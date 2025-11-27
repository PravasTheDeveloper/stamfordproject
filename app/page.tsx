"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getDatabase, ref, onValue, off, Database, DatabaseReference } from 'firebase/database';
import {
  Flame,
  Droplets,
  Thermometer,
  Wind,
  Activity,
  Wifi,
  WifiOff,
  RefreshCw,
  Gauge,
  LucideIcon
} from 'lucide-react';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAQkqLh5omHkp9rkTbjRCTqhTKs4WqOLms",
  authDomain: "stamford-project.firebaseapp.com",
  databaseURL: "https://stamford-project-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "stamford-project",
  storageBucket: "stamford-project.firebasestorage.app",
  messagingSenderId: "396521205799",
  appId: "1:396521205799:web:05c98115d941f70ff79e02"
};

// Initialize Firebase only once
let app: FirebaseApp;
let db: Database;
try {
  if (!getApps().length) {
    app = initializeApp(firebaseConfig);
  } else {
    app = getApp();
  }
  db = getDatabase(app);
} catch (error) {
  console.error("Firebase Initialization Error:", error);
}

// Default/Initial Data matching your screenshot structure
const INITIAL_DATA = {
  flame: 0,
  humidity: 0,
  motion: 0,
  mq4: 0,
  mq9: 0,
  temperature: 0
};

interface SensorCardProps {
  title: string;
  value: number;
  unit: string;
  icon: LucideIcon;
  colorClass: string;
  status: 'danger' | 'warning' | 'normal';
  description: string;
}

const SensorCard = ({ title, value, unit, icon: Icon, colorClass, status, description }: SensorCardProps) => (
  <div className={`relative overflow-hidden bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border border-slate-100 dark:border-slate-700 transition-all duration-300 hover:shadow-xl hover:scale-[1.02]`}>
    <div className={`absolute top-0 right-0 p-4 opacity-10 ${colorClass}`}>
      <Icon size={80} />
    </div>

    <div className="relative z-10">
      <div className="flex items-center gap-3 mb-4">
        <div className={`p-3 rounded-full ${colorClass} bg-opacity-10 dark:bg-opacity-20 text-current`}>
          <Icon size={24} className={colorClass.split(' ')[0]} />
        </div>
        <h3 className="text-slate-500 dark:text-slate-400 font-medium text-sm uppercase tracking-wider">{title}</h3>
      </div>

      <div className="flex items-baseline gap-2">
        <span className="text-4xl font-bold text-slate-800 dark:text-white">
          {value}
        </span>
        <span className="text-sm font-medium text-slate-400">{unit}</span>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${status === 'danger' ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' :
          status === 'warning' ? 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400' :
            'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'
          }`}>
          {status === 'danger' ? 'High Alert' : status === 'warning' ? 'Warning' : 'Normal'}
        </span>
        <span className="text-xs text-slate-400">{description}</span>
      </div>
    </div>
  </div>
);

export default function App() {
  const [sensorData, setSensorData] = useState(INITIAL_DATA);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [useDemoData, setUseDemoData] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Function to simulate data for the demo toggle
  const generateRandomData = () => ({
    flame: Math.floor(Math.random() * 50),     // Lower is usually safer for flame sensors often (logic depends on sensor)
    humidity: 40 + Math.floor(Math.random() * 40),
    motion: Math.random() > 0.5 ? 1 : 0,
    mq4: 100 + Math.floor(Math.random() * 200),
    mq9: 100 + Math.floor(Math.random() * 200),
    temperature: 20 + Math.floor(Math.random() * 15)
  });

  useEffect(() => {
    let interval: NodeJS.Timeout;
    let dataRef: DatabaseReference;

    if (useDemoData) {
      setConnected(true);
      setLoading(false);
      // Simulate updates
      interval = setInterval(() => {
        setSensorData(generateRandomData());
        setLastUpdated(new Date());
      }, 3000);
      setSensorData(generateRandomData()); // Initial demo data
    } else {
      // REAL FIREBASE CONNECTION
      try {
        setLoading(true);
        dataRef = ref(db, 'sensor_data');

        const unsubscribe = onValue(dataRef, (snapshot) => {
          setLoading(false);
          setConnected(true);
          const val = snapshot.val();

          if (val) {
            setSensorData(val);
            setLastUpdated(new Date());
          } else {
            console.log("No data found at 'sensor_data' path");
          }
        }, (error) => {
          console.error("Database Read Error:", error);
          setConnected(false);
          setLoading(false);
        });

        // Cleanup subscription
        return () => {
          off(dataRef);
        };

      } catch (err) {
        console.error("Connection Setup Error:", err);
        setConnected(false);
        setLoading(false);
      }
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [useDemoData]);

  // Determine status thresholds (Custom logic based on typical sensor behavior)
  const getStatus = (type: string, value: number): 'danger' | 'warning' | 'normal' => {
    switch (type) {
      case 'temp': return value >= 50 ? 'danger' : 'normal';
      case 'flame': return value < 800 ? 'danger' : 'normal';
      case 'mq4': return value > 300 ? 'danger' : 'normal';
      case 'mq9': return value > 300 ? 'danger' : 'normal';
      case 'humidity': return value >= 85 ? 'danger' : 'normal';
      case 'motion': return value > 100 ? 'danger' : 'normal';
      default: return 'normal';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-sans p-6 sm:p-8">

      {/* Header Section */}
      <header className="max-w-7xl mx-auto mb-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
              Sensor Dashboard
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Real-time monitoring system • Stamford Project
            </p>
          </div>

          <div className="flex items-center gap-4 bg-white dark:bg-slate-800 p-2 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-2 px-3">
              {connected ? (
                <Wifi className="text-emerald-500" size={18} />
              ) : (
                <WifiOff className="text-red-500" size={18} />
              )}
              <span className={`text-sm font-medium ${connected ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                {connected ? 'Live Stream' : 'Disconnected'}
              </span>
            </div>

            <div className="h-6 w-px bg-slate-200 dark:bg-slate-700"></div>

            <Link
              href="/credits"
              className="text-sm font-medium text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors"
            >
              Credits
            </Link>

            <button
              onClick={() => setUseDemoData(!useDemoData)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md transition-colors"
            >
              <RefreshCw size={16} className={useDemoData ? 'animate-spin-slow' : ''} />
              {useDemoData ? 'Switch to Live DB' : 'View Demo Mode'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className="max-w-7xl mx-auto">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-slate-500">Connecting to Sensors...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

            {/* Temperature Card */}
            <SensorCard
              title="Temperature"
              value={sensorData.temperature}
              unit="°C"
              icon={Thermometer}
              colorClass="text-orange-500"
              status={getStatus('temp', sensorData.temperature)}
              description="Ambient Temp"
            />

            {/* Humidity Card */}
            <SensorCard
              title="Humidity"
              value={sensorData.humidity}
              unit="%"
              icon={Droplets}
              colorClass="text-blue-500"
              status={getStatus('humidity', sensorData.humidity)}
              description="Relative Humidity"
            />

            {/* Flame Sensor Card */}
            <SensorCard
              title="Flame Sensor"
              value={sensorData.flame}
              unit="IR val"
              icon={Flame}
              colorClass="text-red-600"
              status={getStatus('flame', sensorData.flame)}
              description={sensorData.flame < 800 ? "Fire Detected!" : "No Fire Detected"}
            />

            {/* MQ4 Gas Sensor Card */}
            <SensorCard
              title="Methane (MQ4)"
              value={sensorData.mq4}
              unit="ppm"
              icon={Wind}
              colorClass="text-emerald-500"
              status={getStatus('mq4', sensorData.mq4)}
              description="Natural Gas / CNG"
            />

            {/* MQ9 Gas Sensor Card */}
            <SensorCard
              title="CO Gas (MQ9)"
              value={sensorData.mq9}
              unit="ppm"
              icon={Gauge}
              colorClass="text-indigo-500"
              status={getStatus('mq9', sensorData.mq9)}
              description="Carbon Monoxide"
            />

            {/* Motion Sensor Card */}
            <SensorCard
              title="Motion"
              value={sensorData.motion}
              unit="val"
              icon={Activity}
              colorClass="text-purple-500"
              status={getStatus('motion', sensorData.motion)}
              description={sensorData.motion > 100 ? "Motion Detected" : "Area Clear"}
            />

          </div>
        )}

        {/* Footer Info */}
        <div className="mt-12 text-center text-slate-400 text-sm">
          <p>
            Data Source: <span className="font-mono text-slate-500 dark:text-slate-300">/sensor_data</span>
            {lastUpdated && <span> • Last Updated: {lastUpdated.toLocaleTimeString()}</span>}
          </p>
          {!connected && !useDemoData && (
            <p className="mt-2 text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20 inline-block px-4 py-2 rounded-lg">
              ⚠ Cannot connect to live database. Ensure your Firebase Config is correct or try <strong>Demo Mode</strong>.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
