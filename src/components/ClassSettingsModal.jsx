import React, { useState } from 'react';
import { useGradeStore } from '../store/useGradeStore';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Modal } from './ui/Modal';
import { Plus, Trash2 } from 'lucide-react';

export default function ClassSettingsModal({ isOpen, onClose, classId }) {
    const { classes, addClassCategory, removeClassCategory } = useGradeStore();
    const currentClass = classes.find((c) => c.id === classId);
    const categories = currentClass?.gradingCategories || [];

    const [newCategory, setNewCategory] = useState({ name: '', weight: '' });

    const handleAddCategory = (e) => {
        e.preventDefault();
        if (newCategory.name && newCategory.weight) {
            addClassCategory(classId, {
                name: newCategory.name,
                weight: parseFloat(newCategory.weight),
            });
            setNewCategory({ name: '', weight: '' });
        }
    };

    const totalWeight = categories.reduce((sum, cat) => sum + (cat.weight || 0), 0);

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Class Settings - Grading Categories">
            <div className="space-y-6">
                <div>
                    <p className="text-sm text-slate-500 mb-4">
                        Define weighting categories (e.g., Homework 20%, Exams 80%).
                        Weights should ideally total 100%.
                    </p>

                    <div className="bg-slate-50 rounded-lg border border-slate-200 overflow-hidden mb-4">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-100 border-b border-slate-200">
                                <tr>
                                    <th className="px-4 py-2 font-medium text-slate-700">Category Name</th>
                                    <th className="px-4 py-2 font-medium text-slate-700 w-24">Weight (%)</th>
                                    <th className="px-4 py-2 w-10"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {categories.length === 0 ? (
                                    <tr><td colSpan="3" className="px-4 py-3 text-center text-slate-400 italic">No categories defined</td></tr>
                                ) : (
                                    categories.map(cat => (
                                        <tr key={cat.id}>
                                            <td className="px-4 py-2 text-slate-900">{cat.name}</td>
                                            <td className="px-4 py-2 text-slate-900">{cat.weight}%</td>
                                            <td className="px-4 py-2 text-right">
                                                <button onClick={() => removeClassCategory(classId, cat.id)} className="text-slate-400 hover:text-red-500">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                            <tfoot className="bg-slate-50 border-t border-slate-200 font-medium">
                                <tr>
                                    <td className="px-4 py-2 text-slate-700 text-right">Total:</td>
                                    <td className={`px-4 py-2 ${totalWeight !== 100 ? 'text-amber-600' : 'text-green-600'}`}>
                                        {totalWeight}%
                                    </td>
                                    <td></td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>

                <form onSubmit={handleAddCategory} className="flex gap-2 items-end">
                    <div className="flex-1">
                        <label className="block text-xs font-medium text-slate-700 mb-1">New Category</label>
                        <Input
                            placeholder="Ex. Homework"
                            value={newCategory.name}
                            onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                            required
                        />
                    </div>
                    <div className="w-24">
                        <label className="block text-xs font-medium text-slate-700 mb-1">Weight</label>
                        <Input
                            placeholder="20"
                            type="number"
                            min="0"
                            max="100"
                            value={newCategory.weight}
                            onChange={(e) => setNewCategory({ ...newCategory, weight: e.target.value })}
                            required
                        />
                    </div>
                    <Button type="submit" size="sm" className="mb-px">Add</Button>
                </form>

                <div className="pt-4 border-t border-slate-100 flex justify-end">
                    <Button onClick={onClose}>Done</Button>
                </div>
            </div>
        </Modal>
    );
}
