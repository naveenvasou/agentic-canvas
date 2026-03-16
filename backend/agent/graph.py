import os
from typing import Annotated, Literal, TypedDict
from langchain_core.messages import BaseMessage
from langchain_google_genai import ChatGoogleGenerativeAI
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages
from langgraph.prebuilt import ToolNode
from dotenv import load_dotenv

from agent.tools import tools

load_dotenv()

# 1. State Definition
class AgentState(TypedDict):
    messages: Annotated[list[BaseMessage], add_messages]
    workspace_id: str

# 2. Model Initialization
# Using Gemini 1.5 Flash for low latency as requested
model = ChatGoogleGenerativeAI(
    model="gemini-3-flash-preview",
    google_api_key=os.getenv("GEMINI_API_KEY"),
    temperature=0,
    streaming=True
)

# Bind tools to the model
model_with_tools = model.bind_tools(tools)

# 3. Nodes
async def agent_node(state: AgentState):
    """
    The main agent node that calls the LLM.
    It includes a system message to set the persona.
    """
    system_message = {
        "role": "system", 
        "content": f"""You are an intelligent canvas agent.
Your goal is to help the user by answering questions and manipulating the canvas.
You have access to the following tools:
- search_canvas: Search for information in uploaded documents/videos.
- create_artifact: Create new notes/code blocks on the canvas.

Stats:
- Workspace ID: {state.get('workspace_id')}

Guidelines:
- ALWAYS use 'search_canvas' before answering questions about specific content.
- If asked to write code or a note, use 'create_artifact'.
- Be concise.
"""
    }
    
    # We must ensure system_message is the first, but 'messages' in state might not include it
    # Ideally, we prepend it or use it as a prompt template.
    # For ChatGoogleGenerativeAI, we can pass it as the first message or use invoking with config.
    # Simple approach: Prepend to messages
    
    messages = [system_message] + state['messages']
    
    response = await model_with_tools.ainvoke(messages)
    return {"messages": [response]}

def should_continue(state: AgentState) -> Literal["tools", "__end__"]:
    """
    Determine if the agent wants to call a tool or end the conversation.
    """
    messages = state['messages']
    last_message = messages[-1]
    
    if last_message.tool_calls:
        return "tools"
    return "__end__"

# 4. Graph Construction
workflow = StateGraph(AgentState)

# Add nodes
workflow.add_node("agent", agent_node)
workflow.add_node("tools", ToolNode(tools))

# Add edges
workflow.add_edge(START, "agent")
workflow.add_conditional_edges(
    "agent",
    should_continue,
)
workflow.add_edge("tools", "agent") # Loop back to agent after tool call

# Compile
graph = workflow.compile()
