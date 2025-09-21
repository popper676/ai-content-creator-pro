## AI Social Media Content Creator (AWS Bedrock)

End-to-end app to generate platform-optimized social content for SMEs using AWS Bedrock. Backend is Node/Express; frontend is React. Text generation prioritizes Amazon Nova Pro (via inference profile), falls back to Claude 3 Haiku (on‑demand), then Amazon Titan Text Express, and finally a rule-based generator so demos never break.

### Quick Start

Backend (port 8000):
```bash
cd ~/ai-social-media-app/backend
npm install
npm start
# Health: http://localhost:8000/api/health
```

Frontend (port 3000):
```bash
cd ~/ai-social-media-app/frontend
npm install
HOST=0.0.0.0 PORT=3000 npm start
# Open: http://<EC2_PUBLIC_IP>:3000
```

### Environment (.env in backend)
```ini
# Server
PORT=8000
NODE_ENV=production

# AWS (region us-east-1 recommended for Bedrock)
AWS_REGION=us-east-1
BEDROCK_REGION=us-east-1
AWS_ACCESS_KEY_ID=YOUR_ACCESS_KEY
AWS_SECRET_ACCESS_KEY=YOUR_SECRET_KEY

# Optional Bedrock settings
BEDROCK_INFERENCE_PROFILE_ID=your_nova_pro_inference_profile_id   # required for Nova Pro
BEDROCK_NOVA_PRO_MODEL_ID=amazon.nova-pro-v1:0
BEDROCK_HAIKU_MODEL_ID=anthropic.claude-3-haiku-20240307-v1:0
BEDROCK_TITAN_TEXT_MODEL_ID=amazon.titan-text-express-v1

# S3 (optional if you store content)
S3_BUCKET_NAME=your-s3-bucket
```

Grant model access in AWS Console (region: us-east-1):
- Enable access for Anthropic “Claude 3 Haiku” and Amazon “Nova Pro” (and Titan Text Express).
- Nova Pro requires an inference profile; set its ID in `BEDROCK_INFERENCE_PROFILE_ID`.

### Key Files
- `backend/src/server.js`: Express app entry; mounts routes and health check.
- `backend/src/routes/advanced_content_routes.js`: Endpoints for long‑form generation, trend analysis, multi‑platform output.
- `backend/src/services/bedrockNovaProService.js`: Bedrock client with fallback chain Nova Pro → Haiku → Titan Text → rule‑based.
- `frontend/src/components/ContentGenerator.js`: UI to submit brand/campaign data and render variations.

### API Endpoints
- `GET /api/health`: Service status.
- `POST /api/content/generate-complete`
  - body: `{ brandProfile, campaignGoals, platform }`
  - returns: 5 long‑form variations with caption, hashtags, hooks, CTAs, metadata.
- `POST /api/content/analyze-trends`
  - body: `{ industry, platform }`
  - returns: trending topics, viral hashtags, engagement drivers.
- `POST /api/content/generate-multi-platform`
  - body: `{ brandProfile, campaignGoals, platforms[] }`

Example (generate-complete):
```bash
curl -X POST http://localhost:8000/api/content/generate-complete \
  -H "Content-Type: application/json" \
  -d '{
    "brandProfile": {"companyName": "Hsu Beverages", "industry": "Food & Beverage", "brandVoice": "Innovative and friendly", "targetAudience": "Young drinkers aged 20-30", "brandValues": "Community, freshness, innovation"},
    "campaignGoals": {"objective": "Increase sales", "targetReach": "5000", "keyMessage": "Perfect refreshment for every moment"},
    "platform": "instagram"
  }'
```

### Frontend → Backend
In `ContentGenerator.js`, ensure the API base matches your backend:
```js
await axios.post('http://<EC2_PUBLIC_IP>:8000/api/content/generate-complete', payload)
```

### Deployment Notes
- Backend listens on `0.0.0.0:8000` by default. Ensure Security Group allows TCP 8000 from your IP.
- Frontend listens on `0.0.0.0:3000`. Open TCP 3000 in Security Group, or place Nginx in front on port 80.

### Troubleshooting
- Port in use (EADDRINUSE):
  ```bash
  ss -ltnp | grep :8000 || sudo lsof -i :8000
  sudo fuser -k 8000/tcp || true
  ```
- Frontend not reachable on 3000:
  - Set `HOST=0.0.0.0`, open SG for port 3000, restart.
  - Verify: `ss -ltnp | grep :3000` shows `0.0.0.0:3000`.
- Bedrock AccessDenied / model not accessible:
  - Enable model access in Bedrock Console (us-east-1).
  - Attach IAM permissions (AmazonBedrockFullAccess or minimally `bedrock:InvokeModel`).
  - If Nova Pro: create/use an inference profile and set `BEDROCK_INFERENCE_PROFILE_ID`.
- Nova Pro on-demand unsupported:
  - Expected; use inference profile or rely on fallback (Haiku/Titan).
- Logging:
  ```bash
  tail -n 200 backend/server.log | cat
  ```

### Security
- Never commit secrets. Use `.gitignore` to exclude `.env`, keys (`*.pem`, `*.csv`).
- Rotate exposed credentials immediately.

### License
MIT

