import sys
import json
import random
import time
import os
from datetime import datetime

def main():
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Missing project ID"}), file=sys.stderr)
        sys.exit(1)
    
    project_id = sys.argv[1]
    
    # Skip sleep during testing
    if os.environ.get("VITEST") != "true":
        # Simulate realistic analysis duration with random sleep (1-180 seconds)
        sleep_duration = random.randint(1, 180)
        time.sleep(sleep_duration)
    
    # Dummy analysis result
    result = {
        "projectId": project_id,
        "status": "completed",
        "metrics": {
            "totalDataPoints": 100,
            "averageValue": 42.5
        },
        "analyzedAt": datetime.utcnow().isoformat()
    }
    
    print(json.dumps(result))

if __name__ == "__main__":
    main()
