import React, { useRef, useState } from 'react';
import { useGradeStore } from '../store/useGradeStore';
import { Button } from './ui/Button';
import { Download, Upload, AlertTriangle, CheckCircle, Database } from 'lucide-react';
import { Modal } from './ui/Modal';

export default function DataSafetyModal({ isOpen, onClose }) {
    const store = useGradeStore();
    const fileInputRef = useRef(null);
    const [status, setStatus] = useState(null); // 'success', 'error'

    const handleExport = () => {
        const data = {
            version: 1,
            timestamp: new Date().toISOString(),
            classes: store.classes,
            students: store.students,
            assessments: store.assessments,
            grades: store.grades,
            attendance: store.attendance
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `GradeTrack_Backup_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleImport = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const json = JSON.parse(event.target.result);
                store.importData(json);
                setStatus('success');
                setTimeout(() => {
                    setStatus(null);
                    onClose();
                }, 1500);
            } catch (err) {
                console.error(err);
                setStatus('error');
            }
        };
        reader.readAsText(file);
        e.target.value = ''; // reset
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Data Backup & Restore">
            <div className="space-y-6">
                <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg flex gap-3 text-sm text-amber-800">
                    <Database className="w-5 h-5 flex-shrink-0" />
                    <div>
                        <p className="font-semibold mb-1">Your data is local.</p>
                        <p>GradeTrack stores your data in your browser. It is highly recommended to <strong>Download a Backup</strong> regularly to avoid data loss.</p>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="border border-slate-200 p-4 rounded-xl flex flex-col items-center text-center hover:border-indigo-300 transition-colors">
                        <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mb-3">
                            <Download className="w-6 h-6" />
                        </div>
                        <h3 className="font-semibold text-slate-900">Backup Data</h3>
                        <p className="text-xs text-slate-500 mt-1 mb-4">Save a copy of all your classes and grades to your computer.</p>
                        <Button onClick={handleExport} className="w-full">
                            Download Backup
                        </Button>
                    </div>

                    <div className="border border-slate-200 p-4 rounded-xl flex flex-col items-center text-center hover:border-indigo-300 transition-colors">
                        <div className="w-12 h-12 bg-slate-100 text-slate-600 rounded-full flex items-center justify-center mb-3">
                            <Upload className="w-6 h-6" />
                        </div>
                        <h3 className="font-semibold text-slate-900">Restore Data</h3>
                        <p className="text-xs text-slate-500 mt-1 mb-4">Restore from a previously saved backup file.</p>

                        <input
                            type="file"
                            accept=".json"
                            className="hidden"
                            ref={fileInputRef}
                            onChange={handleImport}
                        />
                        <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="w-full">
                            Restore Backup
                        </Button>
                    </div>
                </div>

                {status === 'success' && (
                    <div className="flex items-center gap-2 text-green-600 text-sm font-medium justify-center animate-pulse">
                        <CheckCircle className="w-4 h-4" /> Restore Successful!
                    </div>
                )}
                {status === 'error' && (
                    <div className="flex items-center gap-2 text-red-600 text-sm font-medium justify-center">
                        <AlertTriangle className="w-4 h-4" /> Invalid Backup File
                    </div>
                )}
            </div>
        </Modal>
    );
}
