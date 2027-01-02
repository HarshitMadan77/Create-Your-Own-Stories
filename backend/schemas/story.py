from typing import List, Optional, Dict, Literal
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field

class StoryOptionsSchema(BaseModel):
    text: str
    node_id: Optional[int] = None

class StoryNodeBase(BaseModel):
    content: str
    is_ending: bool = False
    is_winning_ending: bool = False

class CompleteStoryNodeResponse(StoryNodeBase):
    id: int
    options: List[StoryOptionsSchema] = []

    class Config:
        from_attributes = True

class StoryBase(BaseModel):
    title: str
    session_id: Optional[str] = None

    class Config:
        from_attributes = True

class CreateStoryRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    theme: str = Field(min_length=1, max_length=500)
    protagonist: str = Field(default="", max_length=80)
    tone: Literal["Surprise me", "Playful", "Suspenseful", "Cozy", "Epic"] = "Surprise me"
    length: Literal["Short", "Standard", "Detailed"] = "Standard"
    difficulty: Literal["Easy", "Balanced", "Challenging"] = "Balanced"

    def story_brief(self) -> str:
        words = {"Short": "20–40", "Standard": "40–70", "Detailed": "70–100"}
        clues = {
            "Easy": "Give clear clues to the safest choice.",
            "Balanced": "Reward attentive reading with useful clues.",
            "Challenging": "Use subtle clues and plausible distractions.",
        }
        lines = [self.theme, f"Aim for {words[self.length]} words per scene.", clues[self.difficulty]]
        if self.protagonist:
            lines.append(f"Main character: {self.protagonist}")
        if self.tone != "Surprise me":
            lines.append(f"Tone: {self.tone}")
        return "\n".join(lines)

class CompleteStoryResponse(StoryBase):
    id: int
    created_at: datetime
    root_node: CompleteStoryNodeResponse
    all_nodes: Dict[int, CompleteStoryNodeResponse]

    class Config:
        from_attributes = True
