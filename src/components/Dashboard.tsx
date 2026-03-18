import React, { useState, useEffect } from 'react';
import { 
  Thermometer,
  Droplets,
  FlaskConical,
  Waves,
  Scale,
  Gauge,
  Binary,
  Atom,
  Beaker,
  ArrowUp,
  ArrowDown,
  Fan,
  Droplet,
  Power,
  X,
  Battery,
  Zap,
  Loader
} from 'lucide-react';
import { LucideIcon } from 'lucide-react';

// Define type for sensor objects
interface Sensor {
  name: string;
  value: string;
  valueF?: string;
  setPoint?: string;
  setPointF?: string;
  offset?: string;
  offsetF?: string;
  status?: 'high' | 'low';
  icon: LucideIcon;
  color: string;
  gradient: string;
  bgColor: string;
  hasSettings?: boolean;
}

// Define type for control objects
interface Control {
  name: string;
  icon: LucideIcon;
  status: boolean;
  mode: 'off' | 'on' | 'auto';
  setStatus: React.Dispatch<React.SetStateAction<boolean>>;
  setMode: React.Dispatch<React.SetStateAction<'off' | 'on' | 'auto'>>;
  color: string;
  gradient: string;
  bgColor: string;
}

// Interface for the data received from the backend
interface SensorData {
  temperature: number;
  humidity: number;
  isAcPower: boolean;
  batteryLevel: number;
  isLoading: boolean;
}

function Dashboard() {
  const [selectedSensor, setSelectedSensor] = useState<number | null>(null);
  const [tempUnit, setTempUnit] = useState<'C' | 'F'>('C');
  const [fanStatus, setFanStatus] = useState(false);
  const [waterPumpStatus, setWaterPumpStatus] = useState(false);
  const [fanMode, setFanMode] = useState<'off' | 'on' | 'auto'>('off');
  const [waterPumpMode, setWaterPumpMode] = useState<'off' | 'on' | 'auto'>('off');
  
  // State for real sensor data with loading state
  const [sensorData, setSensorData] = useState<SensorData>({
    temperature: 0,
    humidity: 0,
    isAcPower: false,
    batteryLevel: 0,
    isLoading: true // Initially in loading state
  });

  const convertTemp = (temp: string, unit: 'C' | 'F'): string => {
    if (!temp || !temp.includes('°C')) return temp;
    const celsiusValue = parseFloat(temp.replace('°C', ''));
    if (unit === 'F') {
      return `${(celsiusValue * 9/5 + 32).toFixed(1)}°F`;
    }
    return temp;
  };

  // Function to fetch data from the Python script
  const fetchSensorData = async () => {
    try {
      // Make API call to the Flask backend to get real ESP32 data ONLY
      const response = await fetch('http://localhost:5000/api/sensor-data');
      
      if (response.ok) {
        const data = await response.json();
        
        // Log the received data for debugging
        console.log("Received data from API:", data);
        
        // Check if it's an error response
        if (data.error) {
          console.warn("Server message:", data.error);
          setSensorData(prev => ({ ...prev, isLoading: true }));
          return;
        }
        
        // Use strictly the ESP32 data - [temperature, humidity, powerSource, batteryLevel]
        const [temperature, humidity, powerSource, batteryLevel] = data;
        
        // Update our state with the fetched data - ONLY real data from ESP32
        setSensorData({
          temperature: parseFloat(temperature) || 0,
          humidity: parseFloat(humidity) || 0,
          isAcPower: powerSource === 1,
          batteryLevel: parseInt(batteryLevel) || 0,
          isLoading: false
        });
      } else {
        console.error("Error fetching real ESP32 data:", response.statusText);
        setSensorData(prev => ({ ...prev, isLoading: true }));
      }
    } catch (error) {
      console.error("Failed to fetch real ESP32 data:", error);
      setSensorData(prev => ({ ...prev, isLoading: true }));
    }
  };

  // Fetch sensor data every few seconds
  useEffect(() => {
    // Initial fetch
    fetchSensorData();
    
    // Set up interval for continuous fetching
    const intervalId = setInterval(fetchSensorData, 5000);
    
    // Clean up on component unmount
    return () => clearInterval(intervalId);
  }, []);

  // Create sensors array with real-time data or loading placeholders
  const createSensors = (): Sensor[] => {
    return [
      { 
        name: 'Air Temperature',
        value: sensorData.isLoading ? 'Connecting to ESP32...' : `${sensorData.temperature.toFixed(1)}°C`,
        valueF: sensorData.isLoading ? 'Connecting to ESP32...' : `${(sensorData.temperature * 9/5 + 32).toFixed(1)}°F`,
        setPoint: '27.0°C',
        setPointF: '80.6°F',
        offset: sensorData.isLoading ? '...' : `${(sensorData.temperature - 27).toFixed(1)}°C`,
        offsetF: sensorData.isLoading ? '...' : `${((sensorData.temperature - 27) * 9/5).toFixed(1)}°F`,
        status: sensorData.temperature > 27 ? 'high' : 'low',
        icon: Thermometer,
        color: 'text-purple-400',
        gradient: 'from-purple-500 to-pink-500',
        bgColor: 'bg-purple-900/20',
        hasSettings: true
      },
      { 
        name: 'Humidity',
        value: sensorData.isLoading ? 'Connecting to ESP32...' : `${sensorData.humidity}%`,
        setPoint: '70%',
        offset: sensorData.isLoading ? '...' : `${(sensorData.humidity - 70).toFixed(0)}%`,
        status: sensorData.humidity < 70 ? 'low' : 'high',
        icon: Droplets,
        color: 'text-teal-400',
        gradient: 'from-teal-500 to-emerald-500',
        bgColor: 'bg-teal-900/20',
        hasSettings: true
      },
      { 
        name: 'Dissolved Oxygen',
        value: 'No sensor detected',
        icon: FlaskConical,
        color: 'text-gray-400',
        gradient: 'from-gray-600 to-slate-700',
        bgColor: 'bg-gray-900/20'
      },
      { 
        name: 'pH Level',
        value: 'No sensor detected',
        icon: Binary,
        color: 'text-gray-400',
        gradient: 'from-gray-600 to-slate-700',
        bgColor: 'bg-gray-900/20'
      },
      { 
        name: 'Water Temperature',
        value: 'No sensor detected',
        icon: Thermometer,
        color: 'text-gray-400',
        gradient: 'from-gray-600 to-slate-700',
        bgColor: 'bg-gray-900/20'
      },
      { 
        name: 'Salinity',
        value: 'No sensor detected',
        icon: Waves,
        color: 'text-gray-400',
        gradient: 'from-gray-600 to-slate-700',
        bgColor: 'bg-gray-900/20'
      },
      { 
        name: 'Ammonia',
        value: 'No sensor detected',
        icon: Beaker,
        color: 'text-gray-400',
        gradient: 'from-gray-600 to-slate-700',
        bgColor: 'bg-gray-900/20'
      },
      { 
        name: 'Magnesium',
        value: 'No sensor detected',
        icon: Atom,
        color: 'text-gray-400',
        gradient: 'from-gray-600 to-slate-700',
        bgColor: 'bg-gray-900/20'
      },
      { 
        name: 'Turbidity',
        value: 'No sensor detected',
        icon: Gauge,
        color: 'text-gray-400',
        gradient: 'from-gray-600 to-slate-700',
        bgColor: 'bg-gray-900/20'
      }
    ];
  };

  // Use our function to generate the sensors array with real-time data
  const sensors = createSensors();

  const controls: Control[] = [
    {
      name: 'Fans',
      icon: Fan,
      status: fanStatus,
      mode: fanMode,
      setStatus: setFanStatus,
      setMode: setFanMode,
      color: 'text-blue-400',
      gradient: 'from-blue-500 to-indigo-500',
      bgColor: 'bg-blue-900/20'
    },
    {
      name: 'Water Pumps',
      icon: Droplet,
      status: waterPumpStatus,
      mode: waterPumpMode,
      setStatus: setWaterPumpStatus,
      setMode: setWaterPumpMode,
      color: 'text-cyan-400',
      gradient: 'from-cyan-500 to-blue-500',
      bgColor: 'bg-cyan-900/20'
    }
  ];

  const handleSensorClick = (index: number): void => {
    if (sensors[index].hasSettings) {
      setSelectedSensor(index);
    }
  };

  const closeModal = (): void => {
    setSelectedSensor(null);
  };

  // Update rendering logic to show 'Not Connected' if status is false
  const renderStatus = (status: boolean): string => {
    return status ? 'ON' : 'Not Connected';
  };

  return (
    <div className="min-h-screen p-4 md:p-8 bg-gradient-to-br from-gray-900 via-slate-900 to-zinc-900">
      <div className="max-w-[1920px] mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 animate-pulse">
            Shrimp Farm Monitoring
          </h1>
          <div className="flex items-center space-x-3">
            <div className="flex items-center bg-gradient-to-r from-yellow-500 to-amber-500 px-4 py-2 rounded-full text-sm font-medium text-white shadow-lg">
              <Battery className="h-4 w-4 mr-2" />
              <span>Battery: {sensorData.isLoading ? '...' : `${sensorData.batteryLevel}%`}</span>
            </div>
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 px-4 py-2 rounded-full text-sm font-medium text-white shadow-lg animate-bounce">
              Demo
            </div>
          </div>
        </div>
        
        {/* Power Source Indicator */}
        <div className="mb-6 flex justify-end">
          <div className="flex items-center bg-gradient-to-r from-slate-700 to-slate-800 p-3 rounded-xl shadow-md border border-white/5">
            <div className="flex items-center space-x-4">
              <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg ${
                sensorData.isLoading ? 'bg-gray-800 text-gray-400' : 
                (sensorData.isAcPower ? 'bg-green-900/30 text-green-400' : 'bg-gray-800 text-gray-400')
              }`}>
                <Zap className="h-4 w-4" />
                <span className="text-sm font-medium">AC Power</span>
              </div>
              <div className="w-0.5 h-6 bg-gray-700"></div>
              <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg ${
                sensorData.isLoading ? 'bg-gray-800 text-gray-400' : 
                (!sensorData.isAcPower ? 'bg-green-900/30 text-green-400' : 'bg-gray-800 text-gray-400')
              }`}>
                <Battery className="h-4 w-4" />
                <span className="text-sm font-medium">Battery {sensorData.isLoading ? '' : `(${sensorData.batteryLevel}%)`}</span>
              </div>
              <div className="w-0.5 h-6 bg-gray-700"></div>
              <Power className="h-5 w-5 text-purple-400" />
            </div>
          </div>
        </div>
        
        {/* Loading indicator for initial load */}
        {sensorData.isLoading && (
          <div className="mb-4 p-4 bg-yellow-900/20 border border-yellow-700/30 rounded-lg flex items-center justify-center space-x-3">
            <Loader className="h-5 w-5 text-yellow-400 animate-spin" />
            <p className="text-yellow-400">Waiting for real-time data from ESP32. </p>
          </div>
        )}
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
          {sensors.map((sensor, index) => (
            <div
              key={index}
              className={`${sensor.bgColor} backdrop-blur-sm rounded-xl shadow-lg p-4 md:p-6 transform transition-all duration-300 hover:scale-105 hover:-translate-y-1 hover:shadow-xl animate-fade-in border border-white/5 ${sensor.hasSettings ? 'cursor-pointer' : ''}`}
              style={{ animationDelay: `${index * 100}ms` }}
              onClick={() => handleSensorClick(index)}
            >
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3">
                <div className={`bg-gradient-to-br ${sensor.gradient} p-3 rounded-lg transform transition-all duration-300 hover:scale-110`}>
                  <sensor.icon className="h-7 w-7 text-white" />
                </div>
                <div className="flex-1 w-full text-center sm:text-left">
                  <h2 className="text-lg font-semibold text-gray-200 mb-2">
                    {sensor.name}
                  </h2>
                  <div className="space-y-1">
                    {sensor.value !== 'No sensor detected' ? (
                      <>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-400">Current:</span>
                          <span className={`text-lg font-medium ${sensorData.isLoading ? 'text-gray-500' : sensor.color}`}>
                            {sensor.name.includes('Temperature') 
                              ? (tempUnit === 'C' 
                                  ? sensor.value 
                                  : sensor.valueF)
                              : sensor.value}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-400">Set Point:</span>
                          <span className="text-lg font-medium text-gray-300">
                            {sensor.name.includes('Temperature')
                              ? (tempUnit === 'C' 
                                  ? sensor.setPoint 
                                  : sensor.setPointF)
                              : sensor.setPoint}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-400">Offset:</span>
                          <div className="flex items-center space-x-1">
                            {!sensorData.isLoading && (
                              sensor.status === 'high' ? (
                                <ArrowUp className="w-4 h-4 text-red-400" />
                              ) : (
                                <ArrowDown className="w-4 h-4 text-blue-400" />
                              )
                            )}
                            <span className={`text-lg font-medium ${
                              sensorData.isLoading ? 'text-gray-500' :
                              sensor.status === 'high' ? 'text-red-400' : 'text-blue-400'
                            }`}>
                              {sensor.name.includes('Temperature')
                                ? (tempUnit === 'C' 
                                    ? sensor.offset
                                    : sensor.offsetF)
                                : sensor.offset}
                            </span>
                          </div>
                        </div>
                      </>
                    ) : (
                      <p className="text-lg text-gray-500">
                        {sensor.value}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <h2 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400 my-8">
          Controls
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
          {controls.map((control, index) => (
            <div
              key={index}
              className={`${control.bgColor} backdrop-blur-sm rounded-xl shadow-lg p-4 md:p-6 transform transition-all duration-300 hover:scale-105 hover:-translate-y-1 hover:shadow-xl animate-fade-in border border-white/5`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3">
                <div className={`bg-gradient-to-br ${control.gradient} p-3 rounded-lg transform transition-all duration-300 hover:scale-110`}>
                  <control.icon className="h-7 w-7 text-white" />
                </div>
                <div className="flex-1 w-full text-center sm:text-left">
                  <h2 className="text-lg font-semibold text-gray-200 mb-2">
                    {control.name}
                  </h2>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-sm text-gray-400">Status:</span>
                    <span className={`text-lg font-medium ${control.status ? 'text-green-400' : 'text-red-400'}`}>
                      {renderStatus(control.status)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-sm text-gray-400">Mode:</span>
                    <span className={`text-lg font-medium ${
                      control.mode === 'auto' ? 'text-yellow-400' : 
                      control.mode === 'on' ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {control.mode.toUpperCase()}
                    </span>
                  </div>
                  
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <button
                      onClick={() => {
                        control.setMode('off');
                        control.setStatus(false);
                      }}
                      className={`p-2 rounded-lg flex items-center justify-center ${
                        control.mode === 'off' 
                          ? 'bg-red-500 text-white' 
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      <span className="text-sm font-medium">OFF</span>
                    </button>
                    <button
                      onClick={() => {
                        control.setMode('on');
                        control.setStatus(true);
                      }}
                      className={`p-2 rounded-lg flex items-center justify-center ${
                        control.mode === 'on' 
                          ? 'bg-green-500 text-white' 
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      <span className="text-sm font-medium">ON</span>
                    </button>
                    <button
                      onClick={() => {
                        control.setMode('auto');
                        control.setStatus(true);
                      }}
                      className={`p-2 rounded-lg flex items-center justify-center ${
                        control.mode === 'auto' 
                          ? 'bg-yellow-500 text-white' 
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      <span className="text-sm font-medium">AUTO</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Settings Modal */}
      {selectedSensor !== null && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gradient-to-br from-gray-800 to-slate-900 rounded-xl shadow-2xl p-6 max-w-md w-full border border-white/10">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                {sensors[selectedSensor]?.name || ''} Settings
              </h3>
              <button 
                onClick={closeModal}
                className="p-1 rounded-full hover:bg-white/10"
              >
                <X className="h-6 w-6 text-gray-400" />
              </button>
            </div>

            <div className="space-y-6">
              {sensors[selectedSensor]?.name?.includes('Temperature') && (
                <div className="space-y-4">
                  <h4 className="text-md font-medium text-gray-300">Unit</h4>
                  <div className="flex space-x-4">
                    <button
                      onClick={() => setTempUnit('C')}
                      className={`px-4 py-2 rounded-lg ${
                        tempUnit === 'C' 
                          ? 'bg-purple-500 text-white' 
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      Celsius (°C)
                    </button>
                    <button
                      onClick={() => setTempUnit('F')}
                      className={`px-4 py-2 rounded-lg ${
                        tempUnit === 'F' 
                          ? 'bg-purple-500 text-white' 
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      Fahrenheit (°F)
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <h4 className="text-md font-medium text-gray-300">Set Point</h4>
                <div className="flex items-center space-x-4">
                  <input
                    type="range"
                    min={sensors[selectedSensor]?.name?.includes('Temperature') ? "20" : "50"}
                    max={sensors[selectedSensor]?.name?.includes('Temperature') ? "35" : "90"}
                    step="0.5"
                    defaultValue={(sensors[selectedSensor]?.name?.includes('Temperature') 
                      ? parseFloat((sensors[selectedSensor]?.setPoint || "27.0°C").replace('°C', '')) 
                      : parseFloat((sensors[selectedSensor]?.setPoint || "70%").replace('%', ''))).toString()}
                    className="flex-1 accent-purple-500"
                  />
                  <span className="text-gray-300 min-w-[80px] text-center">
                    {sensors[selectedSensor]?.name?.includes('Temperature')
                      ? (tempUnit === 'C' ? sensors[selectedSensor]?.setPoint || '27.0°C' : sensors[selectedSensor]?.setPointF || '80.6°F')
                      : sensors[selectedSensor]?.setPoint || '70%'}
                  </span>
                </div>
              </div>

              <div className="mt-8">
                <button 
                  onClick={closeModal}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 py-3 rounded-lg text-white font-medium hover:from-purple-600 hover:to-pink-600 transition-all duration-300"
                >
                  Apply Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;