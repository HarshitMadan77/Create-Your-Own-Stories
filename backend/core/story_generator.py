from sqlalchemy.orm import Session
from core.config import settings

from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import PydanticOutputParser

from core.prompts import STORY_PROMPT
from models.story import Story, StoryNode
from core.models import StoryLLMResponse, StoryNodeLLM

class StoryGenerator:

    @classmethod
    def _get_llm(cls):
        return ChatGoogleGenerativeAI(
            model="gemini-3.5-flash-lite",
            google_api_key=settings.GEMINI_API_KEY,
            request_timeout=120,
            retries=0,
        )

    @classmethod
    def generate_story(cls, db: Session, session_id: str, theme: str = "fantasy") -> Story:
        llm = cls._get_llm()
        story_parser = PydanticOutputParser(pydantic_object=StoryLLMResponse)
        prompt = ChatPromptTemplate.from_messages([
            (
                "system",
                STORY_PROMPT
            ),
            (
                "human",
                "Create a story from this brief: {brief}"
            )
        ]).partial(format_instructions=story_parser.get_format_instructions())

        raw_response = llm.invoke(prompt.invoke({"brief": theme}))

        response_text = raw_response.content

        if isinstance(response_text, list):
            response_text = "".join(
            block["text"]
            for block in response_text
            if isinstance(block, dict) and block.get("type") == "text"
            )

        story_structure = story_parser.parse(response_text)
        cls._validate_story_structure(story_structure)

        story_db = Story(title = story_structure.title, session_id=session_id)
        db.add(story_db)
        db.flush()

        root_node_data = story_structure.rootNode
        if isinstance(root_node_data, dict):
            root_node_data = StoryNodeLLM.model_validate(root_node_data)

        cls._process_story_node(db, story_db.id, root_node_data, is_root = True)

        db.commit()
        return story_db

    @classmethod
    def _validate_story_structure(cls, story: StoryLLMResponse) -> None:
        ending_count = 0
        winning_count = 0
        losing_count = 0
        winning_at_required_depth = False

        def validate_node(node: StoryNodeLLM, depth: int) -> None:
            nonlocal ending_count, winning_count, losing_count, winning_at_required_depth

            if isinstance(node, dict):
                node = StoryNodeLLM.model_validate(node)

            if depth > 4:
                raise ValueError("Story exceeds the maximum supported depth of 4")

            if node.isEnding:
                ending_count += 1
                if node.isWinningEnding:
                    winning_count += 1
                    if depth >= 3:
                        winning_at_required_depth = True
                else:
                    losing_count += 1
                if node.options:
                    raise ValueError("Ending nodes cannot have options")
                return

            if node.isWinningEnding:
                raise ValueError("A winning ending flag requires an ending node")

            if node.options is None or not 2 <= len(node.options) <= 3:
                raise ValueError("Non-ending nodes must have 2-3 options")

            for option in node.options:
                validate_node(option.nextNode, depth + 1)

        validate_node(story.rootNode, 1)

        if ending_count < 2 or losing_count == 0:
            raise ValueError("Story must contain at least one winning and one losing ending")
        if winning_count == 0:
            raise ValueError("Story must contain a winning ending")
        if not winning_at_required_depth:
            raise ValueError("A winning ending must be reached at depth 3 or 4")

    @classmethod
    def _process_story_node(cls, db: Session, story_id: int, node_data: StoryNodeLLM, is_root: bool = False) -> StoryNode:
        node = StoryNode(
            story_id = story_id,
            content = node_data.content if hasattr(node_data, "content") else node_data["content"],
            is_root = is_root,
            is_ending = node_data.isEnding if hasattr(node_data, "isEnding") else node_data["isEnding"],
            is_winning_ending = node_data.isWinningEnding if hasattr(node_data, "isWinningEnding") else node_data["isWinningEnding"],
            options = []
        )
        db.add(node)
        db.flush()

        if not node.is_ending and (hasattr(node_data, "options") and node_data.options):
            options_list = []
            for option_data in node_data.options:
                    next_node = option_data.nextNode

                    if isinstance(next_node, dict):
                        next_node = StoryNodeLLM.model_validate(next_node)

                    child_node = cls._process_story_node(db, story_id, next_node, False)

                    options_list.append({
                        "text": option_data.text,
                        "node_id": child_node.id
                    })

            node.options = options_list

        db.flush()
        return node
