import os
from google import genai
from dotenv import load_dotenv

# Explicitly load from parent directory
env_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), '.env')
load_dotenv(dotenv_path=env_path, override=True)
api_key = os.getenv("GEMINI_API_KEY")

client = genai.Client(api_key=api_key)

models_to_test = ["gemini-1.5-flash", "models/gemini-1.5-flash", "gemini-2.0-flash-exp", "models/gemini-2.0-flash-exp"]

for model_name in models_to_test:
    print(f"Testing model: {model_name}")
    try:
        chat = client.chats.create(model=model_name)
        response = chat.send_message("Hello")
        print(f"  SUCCESS. Response: {response.text[:20]}...")
    except Exception as e:
        print(f"  FAILED. Error: {e}")
