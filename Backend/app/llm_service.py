import os
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv(override=True)

class LLMService:
    def __init__(self, model_name: str = "gemini-1.5-flash"):
        self.api_key = os.getenv("GEMINI_API_KEY")
        if not self.api_key:
            print("DEBUG: No Gemini API Key found in environment variables.")
        else:
             print(f"DEBUG: Loading Gemini API Key: {self.api_key[:5]}...{self.api_key[-4:]}")

        # Ensure model name is correct for new SDK
        if not model_name.startswith("models/"):
            self.model_name = f"models/{model_name}"
        else:
            self.model_name = model_name
        
        # Initialize the Client
        if self.api_key:
            self.client = genai.Client(api_key=self.api_key)
        else:
            self.client = None

    async def generate_response(self, system_prompt: str, history: list, message: str):
        if not self.client:
             # Mock response if no key
             return self._mock_response("No API Key configured.")

        # Format history for google-genai SDK
        # The new SDK chat history format is compatible with list of Content objects or dicts
        formatted_history = []
        for msg in history:
            role = "user" if msg.role == "user" else "model"
            formatted_history.append(types.Content(
                role=role,
                parts=[types.Part.from_text(text=msg.content)]
            ))
            
        try:
            # Create a chat session
            chat = self.client.chats.create(
                model=self.model_name,
                history=formatted_history,
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt
                )
            )

            response = chat.send_message(message)
            
            # Extract usage metadata
            usage = {
                "prompt_tokens": 0,
                "response_tokens": 0,
                "total_tokens": 0
            }
            
            if response.usage_metadata:
                usage["prompt_tokens"] = response.usage_metadata.prompt_token_count
                usage["response_tokens"] = response.usage_metadata.candidates_token_count
                usage["total_tokens"] = response.usage_metadata.total_token_count
            
            return response.text, usage

        except Exception as e:
            error_msg = str(e)
            print(f"GenAI Error: {error_msg}")
            
            if "429" in error_msg:
                 return self._mock_response("Quota exceeded.")
            if "404" in error_msg:
                 if self.model_name != "models/gemini-1.5-flash":
                     print(f"DEBUG: Model '{self.model_name}' not found. Retrying with default...")
                     try:
                         fallback_chat = self.client.chats.create(
                            model="models/gemini-1.5-flash",
                            history=formatted_history,
                            config=types.GenerateContentConfig(
                                system_instruction=system_prompt
                            )
                         )
                         response = fallback_chat.send_message(message)
                         
                         # Extract usage (duplicated logic, but safe)
                         usage = {"prompt_tokens": 0, "response_tokens": 0, "total_tokens": 0}
                         if response.usage_metadata:
                            usage["prompt_tokens"] = response.usage_metadata.prompt_token_count
                            usage["response_tokens"] = response.usage_metadata.candidates_token_count
                            usage["total_tokens"] = response.usage_metadata.total_token_count
                            
                         return response.text, usage
                     except Exception as retry_e:
                         print(f"Fallback failed: {retry_e}")
                         return self._mock_response(f"Model '{self.model_name}' not found and fallback failed.")
                 
                 return self._mock_response(f"Model '{self.model_name}' not found.")
            
            # If it's another error, re-raise or handle gracefully? 
            # For this prototype, let's return a mock error message to the chat instead of crashing
            return f"[ERROR] An API error occurred: {error_msg}", {"prompt_tokens": 0, "response_tokens": 0, "total_tokens": 0}

    def _mock_response(self, reason: str, p_tokens: int = 0, r_tokens: int = 0):
        return f"[MOCK RESPONSE] {reason} This is a simulated response to ensure the UI works.", {
            "prompt_tokens": p_tokens,
            "response_tokens": r_tokens,
            "total_tokens": p_tokens + r_tokens
        }
