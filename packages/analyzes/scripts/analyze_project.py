import sys
import json
from datetime import datetime

def main():
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Missing project ID"}), file=sys.stderr)
        sys.exit(1)
    
    project_id = sys.argv[1]
    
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
