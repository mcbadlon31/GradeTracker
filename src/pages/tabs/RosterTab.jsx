import React, { useState, useRef } from 'react';
import { useGradeStore } from '../../store/useGradeStore';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Plus, Trash2, User, Upload } from 'lucide-react';

export default function RosterTab({ classId }) {
    const { students, addStudent, removeStudent } = useGradeStore();
    const classStudents = students.filter(s => s.classId === classId);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newStudent, setNewStudent] = useState({ firstName: '', lastName: '', studentId: '' });
    const fileInputRef = useRef(null);

    const handleAddStudent = (e) => {
        e.preventDefault();
        if (newStudent.firstName && newStudent.lastName) {
            addStudent({
                classId,
                name: `${newStudent.firstName} ${newStudent.lastName} `,
                studentId: newStudent.studentId
            });
            setNewStudent({ firstName: '', lastName: '', studentId: '' });
            setIsModalOpen(false);
        }
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const text = event.target.result;
            const lines = text.split('\n');
            // Simple CSV parser: Name,ID
            // Skip header if present (heuristic: check if first row has "name" or "id")
            let startIndex = 0;
            if (lines[0].toLowerCase().includes('name')) startIndex = 1;

            for (let i = startIndex; i < lines.length; i++) {
                const line = lines[i].trim();
                if (!line) continue;

                const parts = line.split(',');
                if (parts.length >= 1) {
                    const name = parts[0].trim().replace(/"/g, ''); // Remove quotes
                    const studentId = parts[1] ? parts[1].trim().replace(/"/g, '') : '';

                    if (name) {
                        addStudent({
                            classId,
                            name,
                            studentId
                        });
                    }
                }
            }
        };
        reader.readAsText(file);
        // Reset
        e.target.value = '';
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-slate-800">Student Roster ({classStudents.length})</h3>
                <div className="flex gap-2">
                    <input
                        type="file"
                        accept=".csv"
                        className="hidden"
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                    />
                    <Button size="sm" variant="outline" onClick={() => fileInputRef.current?.click()}>
                        <Upload className="w-4 h-4 mr-2" /> Import CSV
                    </Button>
                    <Button size="sm" onClick={() => setIsModalOpen(true)}>
                        <Plus className="w-4 h-4 mr-2" /> Add Student
                    </Button>
                </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-3 font-medium text-slate-500">Name</th>
                            <th className="px-6 py-3 font-medium text-slate-500">Student ID</th>
                            <th className="px-6 py-3 font-medium text-slate-500 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {classStudents.length === 0 ? (
                            <tr>
                                <td colSpan="3" className="px-6 py-8 text-center text-slate-500">
                                    No students in this class yet.
                                </td>
                            </tr>
                        ) : (
                            classStudents.map((student) => (
                                <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-3 font-medium text-slate-900 flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                                            <User className="w-4 h-4" />
                                        </div>
                                        {student.name}
                                    </td>
                                    <td className="px-6 py-3 text-slate-600">{student.studentId || '-'}</td>
                                    <td className="px-6 py-3 text-right">
                                        <button
                                            onClick={() => removeStudent(student.id)}
                                            className="text-slate-400 hover:text-red-600 transition-colors"
                                            title="Remove Student"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Add New Student"
            >
                <form onSubmit={handleAddStudent} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">First Name</label>
                            <Input
                                value={newStudent.firstName}
                                onChange={(e) => setNewStudent({ ...newStudent, firstName: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Last Name</label>
                            <Input
                                value={newStudent.lastName}
                                onChange={(e) => setNewStudent({ ...newStudent, lastName: e.target.value })}
                                required
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Student ID (Optional)</label>
                        <Input
                            value={newStudent.studentId}
                            onChange={(e) => setNewStudent({ ...newStudent, studentId: e.target.value })}
                        />
                    </div>
                    <div className="flex justify-end gap-2 pt-4">
                        <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                        <Button type="submit">Add Student</Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
