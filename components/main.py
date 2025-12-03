from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from google import genai
import tempfile
import os

app = FastAPI()

# Allow CORS for local dev/testing
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = genai.Client()

@app.post("/analyze-video/")
async def analyze_video(file: UploadFile = File(...)):
    # Save uploaded file to a temp location
    with tempfile.NamedTemporaryFile(delete=False, suffix=os.path.splitext(file.filename)[-1]) as tmp:
        contents = await file.read()
        tmp.write(contents)
        tmp_path = tmp.name

    try:
        # Upload to Gemini
        myfile = client.files.upload(file=tmp_path)
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=[
                myfile,
                "Summarize this video. Then create a quiz with an answer key based on the information in this video."
            ]
        )
        return {"markdown": response.text}
    finally:
        os.remove(tmp_path)