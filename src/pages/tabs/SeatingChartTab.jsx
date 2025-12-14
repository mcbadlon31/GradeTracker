import React, { useState } from 'react';
import { useGradeStore } from '../../store/useGradeStore';
import { Button } from '../../components/ui/Button';
import { DndContext, useDraggable, useDroppable, DragOverlay } from '@dnd-kit/core';
import { cn } from '../../lib/utils';
import { Grid, Save } from 'lucide-react';

const GRID_SIZE = 50; // pixels
const COLS = 12;
const ROWS = 8;

export default function SeatingChartTab({ classId }) {
    const { students, updateStudentPosition } = useGradeStore();
    const classStudents = students.filter(s => s.classId === classId);

    const [isEditing, setIsEditing] = useState(false);
    const [activeId, setActiveId] = useState(null);

    // Map of studentId -> {x, y} relative to grid cells
    // We store x,y as indices (col, row) in the backend or pixels?
    // Store assumes x,y are pixels or indices. Let's use indices (col, row) for cleanliness.

    const handleDragEnd = (event) => {
        const { active, over } = event;
        setActiveId(null);

        if (active && over) {
            // Extract col/row from over.id "cell-col-row"
            const [, col, row] = over.id.split('-').map(Number);
            // check if spot taken (optional, or allow stacking/swap)
            // Let's allow moving.
            updateStudentPosition(active.id, col, row);
        }
    };

    const handleDragStart = (event) => setActiveId(event.active.id);

    // Helper to render grid cells
    const renderGrid = () => {
        const cells = [];
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                cells.push(
                    <DroppableCell key={`${c}-${r}`} col={c} row={r}>
                        {/* If student is here/editing, render placeholder? No, students are overlay */}
                    </DroppableCell>
                );
            }
        }
        return cells;
    };

    return (
        <div className="flex flex-col h-full">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-slate-800">Seating Chart</h3>
                <div className="text-sm text-slate-500 flex items-center gap-4">
                    {isEditing && <span className="text-amber-600 animate-pulse">Drag students to arrange desks</span>}
                    <Button variant={isEditing ? "default" : "outline"} onClick={() => setIsEditing(!isEditing)}>
                        {isEditing ? <><Save className="w-4 h-4 mr-2" /> Done</> : <><Grid className="w-4 h-4 mr-2" /> Arrange Seats</>}
                    </Button>
                </div>
            </div>

            <div className="flex-1 bg-slate-100 border border-slate-300 rounded-lg overflow-hidden relative shadow-inner">
                <DndContext onDragEnd={handleDragEnd} onDragStart={handleDragStart}>
                    {/* The Grid */}
                    <div
                        className="grid relative"
                        style={{
                            gridTemplateColumns: `repeat(${COLS}, ${GRID_SIZE}px)`,
                            gridTemplateRows: `repeat(${ROWS}, ${GRID_SIZE}px)`,
                            width: 'fit-content',
                            margin: '0 auto',
                            padding: '24px'
                        }}
                    >
                        {renderGrid()}

                        {/* Students Layer */}
                        {classStudents.map(student => (
                            <DraggableStudent
                                key={student.id}
                                student={student}
                                isEditing={isEditing}
                                gridSize={GRID_SIZE}
                            />
                        ))}
                    </div>

                    <DragOverlay>
                        {activeId ? (
                            <div className="w-[46px] h-[46px] bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold shadow-xl border-2 border-white">
                                {classStudents.find(s => s.id === activeId)?.name?.charAt(0)}
                            </div>
                        ) : null}
                    </DragOverlay>
                </DndContext>
            </div>
        </div>
    );
}

function DroppableCell({ col, row, children }) {
    const { setNodeRef, isOver } = useDroppable({
        id: `cell-${col}-${row}`,
    });

    return (
        <div
            ref={setNodeRef}
            className={cn(
                "border border-slate-200/50 rounded-lg bg-white/20 transition-colors",
                isOver ? "bg-indigo-100 border-indigo-300" : ""
            )}
            style={{ width: 48, height: 48, margin: 1 }}
        >
            {children}
        </div>
    );
}

function DraggableStudent({ student, isEditing, gridSize }) {
    // x/y are indices. If undefined, default to stash?
    // If x/y undefined, render in a "holding pen" or default 0,0?
    // Let's assume store defaults to 0,0.
    const x = student.x || 0;
    const y = student.y || 0;

    const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
        id: student.id,
        disabled: !isEditing
    });

    // Calculate absolute position based on grid column/row + padding
    const style = {
        position: 'absolute',
        left: 24 + (x * gridSize) + 1, // 24 padding + col * size + gap
        top: 24 + (y * gridSize) + 1,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 50 : 10,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...listeners}
            {...attributes}
            className={cn(
                "w-[46px] h-[46px] rounded-lg shadow-sm flex items-center justify-center text-xs font-semibold select-none transition-shadow",
                isEditing ? "cursor-grab active:cursor-grabbing bg-indigo-50 border border-indigo-200 text-indigo-700 hover:shadow-md hover:bg-white" : "bg-white border border-slate-200 text-slate-700"
            )}
            title={student.name}
        >
            {student.name.split(' ').map(n => n[0]).join('')}
        </div>
    );
}
