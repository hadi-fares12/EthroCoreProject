import requests
import json

BASE_URL = "http://localhost:8000"

def test_chat():
    # 1. Get Agents
    try:
        print("Fetching agents...")
        response = requests.get(f"{BASE_URL}/agents/")
        agents = response.json()
        
        if not agents:
            print("No agents found in database.")
            return

        print(f"Found {len(agents)} agents.")
        
        # 2. Test Chat with first agent
        agent_id = agents[0]['id']
        agent_name = agents[0]['name']
        print(f"Testing chat with Agent {agent_id} ({agent_name})...")
        
        payload = {"message": "hi"}
        chat_response = requests.post(f"{BASE_URL}/agents/{agent_id}/chat", json=payload)
        
        if chat_response.status_code == 200:
            data = chat_response.json()
            print(f"\n[SUCCESS] Agent Reply: {data['content']}")
        else:
            print(f"\n[FAILED] Status: {chat_response.status_code}")
            print(f"Error: {chat_response.text}")

    except Exception as e:
        print(f"Test failed: {e}")

if __name__ == "__main__":
    test_chat()
