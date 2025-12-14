import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useGradeStore } from '../store/useGradeStore';
import { Button } from '../components/ui/Button';
import { Users, GraduationCap, Settings, ArrowLeft, CalendarCheck } from 'lucide-react';
import { cn } from '../lib/utils';
// Sub-components will go here or be imported
import RosterTab from './tabs/RosterTab';
import GradesTab from './tabs/GradesTab';
import AttendanceTab from './tabs/AttendanceTab';
import SeatingChartTab from './tabs/SeatingChartTab';
import ClassSettingsModal from '../components/ClassSettingsModal';

export default function ClassView() {
    const { classId } = useParams();
    const { classes } = useGradeStore();
    const currentClass = classes.find(c => c.id === classId);
    const [activeTab, setActiveTab] = useState('grades');
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);

    if (!currentClass) {
        return (
            <div className="p-8 text-center text-slate-500">
                <h2 className="text-xl font-bold">Class not found</h2>
                <Link to="/" className="text-indigo-600 hover:underline">Return to Dashboard</Link>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full">
            <div className="bg-white border-b border-slate-200 px-8 py-6">
                <div className="mb-4">
                    <Link to="/" className="inline-flex items-center text-sm text-slate-500 hover:text-indigo-600 transition-colors">
                        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
                    </Link>
                </div>
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">{currentClass.name}</h1>
                        <p className="text-slate-500">{currentClass.subject} • {currentClass.section}</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => setIsSettingsOpen(true)}>
                        <Settings className="w-4 h-4 mr-2" /> Class Settings
                    </Button>
                </div>

                <div className="flex gap-6 mt-8">
                    <button
                        onClick={() => setActiveTab('grades')}
                        className={cn(
                            "pb-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2",
                            activeTab === 'grades'
                                ? "border-indigo-600 text-indigo-600"
                                : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
                        )}
                    >
                        <GraduationCap className="w-4 h-4" /> Gradebook
                    </button>
                    <button
                        onClick={() => setActiveTab('roster')}
                        className={cn(
                            "pb-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2",
                            activeTab === 'roster'
                                ? "border-indigo-600 text-indigo-600"
                                : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
                        )}
                    >
                        <Users className="w-4 h-4" /> Students & Roster
                    </button>
                    <button
                        onClick={() => setActiveTab('attendance')}
                        className={cn(
                            "pb-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2",
                            activeTab === 'attendance'
                                ? "border-indigo-600 text-indigo-600"
                                : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
                        )}
                    >
                        <CalendarCheck className="w-4 h-4" /> Attendance
                    </button>
                    <button
                        onClick={() => setActiveTab('seating')}
                        className={cn(
                            "pb-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2",
                            activeTab === 'seating'
                                ? "border-indigo-600 text-indigo-600"
                                : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
                        )}
                    >
                        <Settings className="w-4 h-4" /> Seating
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-auto bg-slate-50 p-8">
                {activeTab === 'grades' && <GradesTab classId={classId} />}
                {activeTab === 'roster' && <RosterTab classId={classId} />}
                {activeTab === 'attendance' && <AttendanceTab classId={classId} />}
                {activeTab === 'seating' && <SeatingChartTab classId={classId} />}
            </div>

            <ClassSettingsModal
                isOpen={isSettingsOpen}
                onClose={() => setIsSettingsOpen(false)}
                classId={classId}
            />
        </div>
    );
}
