import React, { useEffect, useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { format } from 'date-fns';
import {
  getWeekdays,
  updateWeekday,
  getHolidays,
  addHoliday,
} from '../api/settingsApi'; // ✅ Clean API import

interface DashboardSummaryProps {
  totalToday: number;
  nextHoliday: { title: string; date: string } | null;
  approvedLeavesCount: number;
}

interface Holiday {
  id: number;
  title: string;
  fromDate: string;
  toDate: string;
}

const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const today = new Date().toLocaleDateString('en-IN', {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

const capitalize = (str: string) =>
  str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();

interface Weekday {
  id: number;
  dayName: string; // e.g. "Monday"
  isActive: boolean;
}

const DashboardPage: React.FC<DashboardSummaryProps> = ({
  totalToday,
  nextHoliday,
  approvedLeavesCount,
}) => {
  const [time, setTime] = useState<string>(new Date().toLocaleTimeString());
  const [date, setDate] = useState<Date>(new Date());
  const [attendanceDays, setAttendanceDays] = useState<string[]>([]);
  const [excludedDates, setExcludedDates] = useState<
    { type: string; title?: string; from: Date; to?: Date }[]
  >([]);
  const [showPopup, setShowPopup] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [popupDate, setPopupDate] = useState<Date | null>(null);
  const [isSingleDay, setIsSingleDay] = useState(true);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [holidayTitle, setHolidayTitle] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showConfirmPopup, setShowConfirmPopup] = useState(false);
  const [lastClickedDate, setLastClickedDate] = useState<Date | null>(null);
  const [weekdayData, setWeekdayData] = useState<Weekday[]>([]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await getWeekdays();
        const backendWeekdays: Weekday[] = Array.isArray(res.data) ? res.data : [];
        const selectedDays = backendWeekdays
          .filter((day) => day.isActive)
          .map((day) => capitalize(day.dayName));
        setAttendanceDays(selectedDays);
        setWeekdayData(backendWeekdays);
      } catch (err) {
        console.error('Error loading weekdays:', err);
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await getHolidays();
        const backendHolidays = res.data.map((h: Holiday) => ({
          type: 'holiday',
          title: h.title,
          from: new Date(h.fromDate),
          to: h.toDate ? new Date(h.toDate) : undefined,
        }));
        setExcludedDates(backendHolidays);
      } catch (err) {
        console.error('Error loading holidays:', err);
      }
    })();
  }, []);

  const handleDoubleClick = () => {
    if (lastClickedDate) {
      setPopupDate(lastClickedDate);
      setSelectedDate(lastClickedDate);
      setShowPopup(true);
      setIsSingleDay(true);
      setFromDate('');
      setToDate('');
      setHolidayTitle('');
    }
  };

  const closePopup = () => setShowPopup(false);

  const handlePopupSubmit = async () => {
    try {
      if (!holidayTitle || !selectedDate) {
        alert("Please select a date and provide a title");
        return;
      }

      const formattedFrom = format(selectedDate, 'yyyy-MM-dd');
      const formattedTo = !isSingleDay && toDate ? toDate : formattedFrom;

      const payload = {
        title: holidayTitle,
        fromDate: formattedFrom,
        toDate: formattedTo,
      };

      await addHoliday(payload);

      setExcludedDates((prev) => [
        ...prev,
        {
          type: 'holiday',
          title: holidayTitle,
          from: new Date(formattedFrom),
          to: new Date(formattedTo),
        },
      ]);

      closePopup();
    } catch (err) {
      console.error('❌ Error saving holiday:', err);
      alert('Failed to save holiday');
    }
  };

  const handleConfirm = async () => {
    console.log('🟢 handleConfirm clicked!');
    try {
      for (const day of weekdayData) {
        const shouldBeActive = attendanceDays.includes(capitalize(day.dayName));
        if (day.isActive !== shouldBeActive) {
          console.log(`Updating ${day.dayName} to`, shouldBeActive);
          await updateWeekday(day.id, shouldBeActive);
        }
      }
      // alert('✅ Attendance days updated successfully!');
      setShowConfirmPopup(false);
    } catch (err) {
      console.error('❌ Error updating weekdays:', err);
      alert('❌ Failed to update weekdays');
    }
  };

  const toggleDay = (day: string) => {
    setAttendanceDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  useEffect(() => {
    if (selectedDate) {
      const formatted = selectedDate.toISOString().split('T')[0];
      setFromDate(formatted);
    }
  }, [selectedDate]);

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

        <h1 className="text-3xl font-extrabold text-blue-800">Dashboard Summary</h1>

        {/* clock and date */}
        <div className="flex flex-col sm:items-end text-m text-gray-800 dark:text-gray-200 font-mono space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-gray-500">🕒</span>
            <span className="font-semibold">{time}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-500">📆</span>
            <span className="font-semibold">{today}</span>
          </div>
        </div>

      </div>
      {/* line */}
      <div className="w-full h-[2px] bg-gray-600 my-3" />


      {/* totalclockin, holiday, paid leave */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Total Clock-ins */}
        <div className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-lg p-6 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 transition-all hover:scale-[1.02] hover:shadow-xl">
          <p className="text-lg sm:text-xl text-gray-800 dark:text-gray-100 flex items-center gap-2">
            ✅ <span>Total Clock-ins Today:</span>
            <strong className="text-blue-700 dark:text-blue-400 ml-auto">{totalToday}</strong>
          </p>
        </div>

        {/* Next Holiday */}
        <div className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-lg p-6 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 transition-all hover:scale-[1.02] hover:shadow-xl">
          <p className="text-lg sm:text-xl text-gray-800 dark:text-gray-100 flex items-center gap-2">
            📅 <span>Next Holiday:</span>
            <strong className="text-green-700 dark:text-green-400 ml-auto">
              {nextHoliday?.title || 'N/A'} ({nextHoliday?.date || '-'})
            </strong>
          </p>
        </div>

        {/* Approved Paid Leaves */}
        <div className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-lg p-6 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 transition-all hover:scale-[1.02] hover:shadow-xl">
          <p className="text-lg sm:text-xl text-gray-800 dark:text-gray-100 flex items-center gap-2">
            🏖️ <span>Approved Paid Leaves:</span>
            <strong className="text-purple-700 dark:text-purple-400 ml-auto">{approvedLeavesCount}</strong>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* select-weekdays */}
        <div className="relative">
          {/* Attendance Day Selector Card */}
          <div className="bg-white/70 dark:bg-gray-900/80 backdrop-blur-lg p-6 sm:p-8 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 w-full max-w-md mx-auto space-y-6 transition-all hover:shadow-xl hover:scale-[1.01]">
            <h2 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
              Select Attendance Days
            </h2>

            <div className="flex flex-wrap gap-3">
              {weekdays.map((day) => (
                <button
                  key={day}
                  onClick={() => toggleDay(day)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-150 border shadow-sm ${attendanceDays.includes(day)
                    ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 border-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                >
                  {day}
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowConfirmPopup(true)}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-xl font-semibold shadow-md transition duration-200"
            >
              Confirm Attendance Days
            </button>
          </div>

          {/* Confirmation Modal */}
          {showConfirmPopup && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md px-4">
              <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 w-full max-w-sm p-6 space-y-4 animate-fadeIn transition-all">
                <h3 className="text-xl font-semibold text-gray-800 dark:text-white">Confirm Your Selection</h3>

                <p className="text-sm text-gray-700 dark:text-gray-300">
                  You selected:{" "}
                  <span className="text-blue-600 dark:text-blue-400 font-medium">
                    {attendanceDays.join(', ')}
                  </span>
                </p>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    className="px-4 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                    onClick={() => setShowConfirmPopup(false)}
                  >
                    Cancel
                  </button>
                  <button
                    className="px-4 py-1.5 rounded-lg bg-green-600 text-white hover:bg-green-700 transition"
                    onClick={handleConfirm}
                  >
                    Confirm
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* calender */}
        <div className="bg-white/70 dark:bg-gray-900/80 backdrop-blur-md p-6 sm:p-8 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 w-fit transition-all hover:scale-[1.01] hover:shadow-xl">
          <div className="inline-block" onDoubleClick={handleDoubleClick}>
            <Calendar
              value={date}
              onChange={(val) => {
                const newVal = val as Date;
                setDate(newVal);
                setSelectedDate(newVal);
                setLastClickedDate(newVal);
              }}
            />
          </div>
        </div>

        {/* holidaypopup */}
        {showPopup && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center px-4">
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-blue-200 dark:border-gray-700 w-full max-w-md p-6 sm:p-8 animate-fadeIn space-y-5">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
                Holiday — <span className="text-blue-600">{selectedDate ? format(selectedDate, 'dd MMM yyyy') : '-'}</span>
              </h2>

              <input
                type="text"
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Holiday Title"
                value={holidayTitle}
                onChange={(e) => setHolidayTitle(e.target.value)}
              />

              <label className="flex items-center space-x-3 text-gray-700 dark:text-gray-200">
                <input
                  type="checkbox"
                  className="accent-blue-600"
                  checked={isSingleDay}
                  onChange={(e) => setIsSingleDay(e.target.checked)}
                />
                <span>Single Day</span>
              </label>

              {!isSingleDay && (
                <div className="space-y-3">
                  <input
                    type="date"
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                  />
                  <input
                    type="date"
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                  />
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4">
                <button
                  className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                  onClick={closePopup}
                >
                  Cancel
                </button>
                <button
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition"
                  onClick={handlePopupSubmit}
                >
                  Save Holiday
                </button>
              </div>
            </div>
          </div>
        )}

        {/* holiday-history */}
        {excludedDates.length > 0 && (
          <div className="mt-12 col-span-full">
            <h3 className="text-2xl font-extrabold mb-6 text-gray-800 dark:text-gray-100 flex items-center gap-2">
              📌 Marked Dates History
            </h3>

            <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-700 shadow-md">
              <table className="min-w-full text-sm text-left text-gray-700 dark:text-gray-300">
                <thead className="bg-gray-300 dark:bg-gray-800 text-gray-700 dark:text-gray-200 text-sm tracking-wider">
                  <tr>
                    <th className="px-6 py-4 font-bold">Title</th>
                    <th className="px-6 py-4 font-bold">Marked Days</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {excludedDates.map((entry, idx) => {
                    const from = format(entry.from, 'dd MMM');
                    const to = entry.to ? format(entry.to, 'dd MMM') : null;
                    return (
                      <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                        <td className="px-6 py-3 whitespace-nowrap">{entry.title || '-'}</td>
                        <td className="px-6 py-3 whitespace-nowrap">
                          {to ? `From ${from} → To ${to}` : `Single Day — ${from}`}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </section>
  );
};

export default DashboardPage;
