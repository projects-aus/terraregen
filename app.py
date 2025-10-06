from flask import Flask, render_template, Response, jsonify
import cv2
import numpy as np

app = Flask(__name__, static_folder='static')

# Open the webcam
cap = cv2.VideoCapture(1)  # Change 0 to 1 if needed for your camera

def generate_frames():
    while True:
        ret, frame = cap.read()

        if not ret:
            break

        # Resize and process the frame
        frame_resized = cv2.resize(frame, (640, 480))
        hsv = cv2.cvtColor(frame_resized, cv2.COLOR_BGR2HSV)

        # Define the green color range in HSV
        lower_green = np.array([35, 40, 40])  
        upper_green = np.array([90, 255, 255])  

        # Create a mask for green color
        mask = cv2.inRange(hsv, lower_green, upper_green)
        green_pixel_count = np.sum(mask == 255)
        total_pixel_count = mask.size
        density_percentage = (green_pixel_count / total_pixel_count) * 100

        # Add the crop density text to the frame
        cv2.putText(frame_resized, f"Green Density: {density_percentage:.2f}%", 
                    (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)

        # Encode the frame for streaming
        ret, buffer = cv2.imencode('.jpg', frame_resized)
        frame = buffer.tobytes()

        yield (b'--frame\r\n'
               b'Content-Type: image/jpeg\r\n\r\n' + frame + b'\r\n')


def get_density():
    ret, frame = cap.read()
    if not ret:
        return 0  # Return 0 if no frame is available

    # Resize and process the frame
    frame_resized = cv2.resize(frame, (640, 480))
    hsv = cv2.cvtColor(frame_resized, cv2.COLOR_BGR2HSV)

    # Define the green color range in HSV
    lower_green = np.array([35, 40, 40])  
    upper_green = np.array([90, 255, 255])  

    # Create a mask for green color
    mask = cv2.inRange(hsv, lower_green, upper_green)
    green_pixel_count = np.sum(mask == 255)
    total_pixel_count = mask.size
    density_percentage = (green_pixel_count / total_pixel_count) * 100

    return density_percentage

@app.route('/')
def index():
    return render_template('camera.html')  # Home page

@app.route('/home')
def home():
    return render_template('index.html')  # Live monitoring page


@app.route('/video_feed')
def video_feed():
    return Response(generate_frames(), mimetype='multipart/x-mixed-replace; boundary=frame')

@app.route('/get_density')
def get_density_route():
    density = get_density()
    return jsonify({'density': density})



if __name__ == '__main__':
    app.run(debug=True)

