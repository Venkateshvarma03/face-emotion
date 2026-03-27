# Emotion Recognition System

A real-time emotion detection web application built with OpenCV, Flask, and modern web technologies.

## Features

- **Image Upload**: Upload images for emotion analysis
- **Real-time Detection**: Live webcam emotion detection
- **Modern UI**: Responsive design with TailwindCSS
- **Face Detection**: Automatic face detection and emotion classification
- **Confidence Scores**: Display confidence levels for each detected emotion

## Emotions Detected

- Happy 😊
- Sad 😢
- Angry 😠
- Fear 😨
- Surprise 😲
- Disgust 🤢
- Neutral 😐

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd faceemotion
```

2. Create a virtual environment:
```bash
python -m venv venv
venv\Scripts\activate  # On Windows
source venv/bin/activate  # On macOS/Linux
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. (Optional) Download pre-trained emotion model:
   - Place the emotion model file in the `models/` directory
   - The app will work with face detection even without the emotion model

## Usage

1. Start the Flask application:
```bash
python app.py
```

2. Open your browser and navigate to:
```
http://localhost:5000
```

3. Choose your detection mode:
   - **Upload Image**: Click "Upload Image" and select an image file
   - **Real-time Detection**: Click "Real-time Detection" and allow camera access

## Project Structure

```
faceemotion/
├── app.py                 # Flask backend application
├── requirements.txt       # Python dependencies
├── templates/
│   └── index.html        # Main HTML template
├── static/
│   └── script.js         # Frontend JavaScript
├── models/               # Directory for ML models
└── uploads/              # Directory for uploaded files
```

## API Endpoints

### POST /detect_emotion
Detect emotions in a base64 encoded image.

**Request:**
```json
{
  "image": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ..."
}
```

**Response:**
```json
{
  "image": "data:image/jpeg;base64,processed_image_data",
  "faces": [
    {
      "emotion": "Happy",
      "confidence": 0.85,
      "position": {
        "x": 100,
        "y": 50,
        "width": 120,
        "height": 150
      }
    }
  ],
  "count": 1
}
```

### POST /upload
Upload and analyze an image file.

**Request:** Multipart form data with file field.

**Response:** Same format as /detect_emotion

## Technologies Used

- **Backend**: Flask (Python)
- **Computer Vision**: OpenCV
- **Frontend**: HTML5, JavaScript, TailwindCSS
- **Face Detection**: Haar Cascades
- **Emotion Recognition**: Deep Learning Model (optional)

## Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 79+

## Security Notes

- File uploads are limited to 16MB
- Only image files are accepted (PNG, JPG, JPEG, GIF)
- All processing is done locally; no data is sent to external services

## Troubleshooting

### Camera Not Working
- Ensure you've granted camera permissions
- Check if other applications are using the camera
- Try refreshing the page

### Face Detection Not Working
- Ensure proper lighting
- Face should be clearly visible and facing the camera
- Try different angles or distances

### Model Loading Issues
- The app will work with face detection even without the emotion model
- Console warnings about missing models can be ignored

## License

This project is for educational purposes. Please ensure compliance with local regulations when using emotion recognition technology.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## Support

For issues and questions, please create an issue in the repository.
