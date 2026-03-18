from flask import Flask, jsonify
from flask_cors import CORS
import threading
import time
from script import ESP32SerialCommunication

# Create Flask app and enable CORS
app = Flask(__name__)
CORS(app)

# Create a singleton instance of the ESP32 communication
serial_comm = ESP32SerialCommunication()

# Global variable to store the latest response data
latest_data = None  # No default values - strictly using real ESP32 data only
data_lock = threading.Lock()

def serial_thread_function(serial_comm):
    """
    Thread function to continuously get data from the ESP32 - using only real data
    """
    global latest_data
    
    # Fixed data to send to ESP32
    fixed_data = [45, 67, 89, 12]
    
    while True:
        try:
            # Open serial connection
            print("Connecting to ESP32...")
            serial_comm.connect()
            if serial_comm.is_connected:
                print("Successfully connected to ESP32")
                
                # Send data and receive response - only use real ESP32 data
                response = serial_comm.send_data(fixed_data)
                
                # If valid response, update latest_data
                if response and len(response) == 4:
                    with data_lock:
                        latest_data = response
                    print("Real data from ESP32:", latest_data)
                else:
                    print("Invalid or no response from ESP32")
            else:
                print("Failed to connect to ESP32")
            
            # Close the serial connection
            serial_comm.close()
            print("Closed connection to ESP32")
            
            # Wait before next iteration
            time.sleep(1)
        
        except Exception as e:
            print(f"Error in serial thread: {e}")
            # Ensure connection is closed on error
            serial_comm.close()
            time.sleep(1)

# Start the serial communication thread
serial_thread = threading.Thread(target=serial_thread_function, args=(serial_comm,))
serial_thread.daemon = True
serial_thread.start()

@app.route('/api/sensor-data', methods=['GET'])
def get_sensor_data():
    """
    API endpoint to get strictly real data from the ESP32
    """
    global latest_data
    
    with serial_comm.response_lock:
        current_data = serial_comm.latest_response.copy()
    
    if current_data is None:
        return jsonify({"error": "No real data available from ESP32 yet"}), 503
    
    return jsonify(current_data)

if __name__ == '__main__':
    print("==== ESP32 DATA SERVER ====")
    print("Starting server - ONLY REAL ESP32 DATA WILL BE USED")
    
    # Start the Flask server
    print("Server running at http://localhost:5000")
    app.run(host='0.0.0.0', port=5000, debug=False, use_reloader=False) 