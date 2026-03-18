import serial
import time
import threading
from queue import Queue, Empty

# Configure the serial port
SERIAL_PORT = 'COM4'
BAUD_RATE = 115200

# Fixed data to send
FIXED_DATA = [45, 67, 89, 12]

class ESP32SerialCommunication:
    def __init__(self, port=SERIAL_PORT, baud_rate=BAUD_RATE):
        """
        Initialize the serial communication class
        
        :param port: COM port to connect to
        :param baud_rate: Baud rate for serial communication
        """
        self.port = port
        self.baud_rate = baud_rate
        self.ser = None
        self.is_connected = False
        
        # Shared data storage
        self.latest_response = [0, 0, 0, 0]
        self.response_lock = threading.Lock()

    def connect(self):
        """
        Establish serial connection, closing any existing connection first
        """
        try:
            # Close existing connection if open
            if self.ser and self.ser.is_open:
                self.ser.close()
                print(f"Closed existing connection to {self.port}")
            
            # Open new connection
            self.ser = serial.Serial(self.port, self.baud_rate, timeout=2)
            time.sleep(0.5)  # Wait for serial connection to establish
            
            # Flush input buffer
            self.ser.reset_input_buffer()
            
            self.is_connected = True
            print(f"Successfully opened serial port: {self.port}")
        
        except serial.SerialException as e:
            print(f"Serial Connection Error: {e}")
            self.is_connected = False
            self.ser = None

    def send_data(self, data):
        """
        Send data to ESP32 and parse the response
        
        :param data: List of 4 integers
        :return: Parsed response array or None
        """
        if not self.is_connected:
            print("Not connected. Attempting to connect...")
            self.connect()
        
        if not self.is_connected:
            return None

        try:
            # Format the data as a string
            data_str = f"[{','.join(map(str, data))}]\n"
            
            # Send data
            self.ser.write(data_str.encode('utf-8'))
            
            # Wait and read responses
            time.sleep(0.5)
            response_array = None
            while self.ser.in_waiting:
                response = self.ser.readline().decode('utf-8').strip()
                print(f"ESP32 Response: {response}")
                
                # Try to parse the response into a 4-element array
                try:
                    # Split the response and convert to integers
                    response_array = [int(x) for x in response.split()]
                    if len(response_array) == 4:
                        # Update shared latest response with thread-safe lock
                        with self.response_lock:
                            self.latest_response = response_array
                        print("Parsed Response Array:", response_array)
                        break
                except ValueError:
                    print("Could not parse response into integer array")
            
            return response_array
        
        except (serial.SerialException, Exception) as e:
            print(f"Communication Error: {e}")
            self.is_connected = False
            return None

    def close(self):
        """
        Close the serial connection
        """
        if self.ser and self.ser.is_open:
            self.ser.close()
            print(f"Closed serial connection to {self.port}")
        self.is_connected = False

def serial_thread_function(serial_comm, stop_event):
    """
    Thread function to continuously send data and receive responses
    
    :param serial_comm: ESP32SerialCommunication instance
    :param stop_event: Threading event to signal thread termination
    """
    while not stop_event.is_set():
        try:
            serial_comm.send_data(FIXED_DATA)
            time.sleep(1)  # Delay between sends
        except Exception as e:
            print(f"Error in serial thread: {e}")
            time.sleep(1)

def main():
    # Create serial communication instance
    serial_comm = ESP32SerialCommunication()
    
    # Create a stop event for thread management
    stop_event = threading.Event()
    
    try:
        # Establish initial connection
        serial_comm.connect()
        
        # Create and start the serial communication thread
        serial_thread = threading.Thread(
            target=serial_thread_function, 
            args=(serial_comm, stop_event)
        )
        serial_thread.daemon = True  # Allow thread to be killed when main thread ends
        serial_thread.start()
        
        # Main loop to print latest values
        while True:
            # Safely retrieve the latest response
            with serial_comm.response_lock:
                current_response = serial_comm.latest_response.copy()
            
            # Print the current response
            print("Current Values:", current_response)
            
            # Short sleep to prevent tight loop
            time.sleep(1)
    
    except KeyboardInterrupt:
        print("Stopping communication...")
        # Set the stop event to signal thread termination
        stop_event.set()
        # Wait for thread to finish
        serial_thread.join()
    finally:
        # Ensure connection is closed when done
        serial_comm.close()

if __name__ == "__main__":
    main()