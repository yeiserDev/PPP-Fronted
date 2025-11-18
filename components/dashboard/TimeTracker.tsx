'use client';

import { useState, useEffect } from 'react';

export default function TimeTracker() {
  const [time, setTime] = useState({
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setTime((prevTime) => {
        let { hours, minutes, seconds } = prevTime;

        seconds += 1;

        if (seconds >= 60) {
          seconds = 0;
          minutes += 1;
        }

        if (minutes >= 60) {
          minutes = 0;
          hours += 1;
        }

        return { hours, minutes, seconds };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="grid grid-cols-3 gap-3 text-center text-gray-700 text-xs font-semibold">
      <div className="bg-[#f0f4f9] rounded-md py-3 hover:bg-gray-200 transition">
        <div className="text-gray-900 text-xl font-extrabold">
          {String(time.hours).padStart(2, '0')}
        </div>
        <div className="text-gray-600 mt-1">Horas</div>
      </div>
      <div className="bg-[#f0f4f9] rounded-md py-3 hover:bg-gray-200 transition">
        <div className="text-gray-900 text-xl font-extrabold">
          {String(time.minutes).padStart(2, '0')}
        </div>
        <div className="text-gray-600 mt-1">Minutos</div>
      </div>
      <div className="bg-[#f0f4f9] rounded-md py-3 hover:bg-gray-200 transition">
        <div className="text-gray-900 text-xl font-extrabold">
          {String(time.seconds).padStart(2, '0')}
        </div>
        <div className="text-gray-600 mt-1">Segundos</div>
      </div>
    </div>
  );
}
