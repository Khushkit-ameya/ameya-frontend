"use client";
import React, { useState } from "react";
import { FiPlus } from "react-icons/fi";
import { Trash2, Edit, Tag, Moon, Sun } from "lucide-react";
import Sidebar from "@/components/common/Sidebar/Sidebar";
import Header from "@/components/common/Header";
import BreadcrumbsNavBar from "@/components/common/BreadcrumbNav";
import Title from "@/components/Project/ProjectTitle";
import CreateShift from "@/components/common/forms/CreateShift";
import { useTheme } from "@/store/hooks";
import AssignShiftForm from "@/components/common/forms/AssignShiftForm";
import DeleteConfirmation from "@/components/common/DeleteConfirmation";

type Shift = {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  breakTime: string;
  gracePeriod: string;
  assignedUser?: { id: number; name: string }[];
};

const initialShifts: Shift[] = [
  {
    id: "1",
    name: "Day Shift",
    startTime: "9:00",
    endTime: "17:30",
    breakTime: "30 Minute",
    gracePeriod: "10 Minutes",
    assignedUser: [
      { id: 101, name: "Amit Sharma" },
      { id: 102, name: "Priya Singh" },
      { id: 103, name: "Rahul Verma" },
    ],
  },
  {
    id: "2",
    name: "Night Shift",
    startTime: "20:00",
    endTime: "4:00",
    breakTime: "45 Minute",
    gracePeriod: "15 Minutes",
    assignedUser: [{ id: 201, name: "Vikas Gupta" }],
  },
  {
    id: "3",
    name: "Evening Shift",
    startTime: "18:00",
    endTime: "5:00",
    breakTime: "60 Minute",
    gracePeriod: "20 Minutes",
    assignedUser: [
      { id: 301, name: "Sonia Mehra" },
      { id: 302, name: "Rohit Kumar" },
      { id: 303, name: "Karan Patel" },
      { id: 304, name: "Neha Yadav" },
      { id: 305, name: "Deepak Chauhan" },
    ],
  },
];

export default function ShiftPage() {
  const [shifts, setShifts] = useState<Shift[]>(initialShifts);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editShift, setEditShift] = useState<Shift | null>(null);
  const [showAssignForm, setShowAssignForm] = useState(false);
  const { isDark, colors, companyThemeColor } = useTheme();
  const [activeShift, setActiveShift] = useState<Shift | null>(null);
  const handleAssignShift = () => setShowAssignForm(true);

  // Dynamic shift list for dropdown
  const dynamicShiftList = [
    ...shifts.map((s) => ({
      label: s.name,
      value: s.name,
      icon: <Tag className="w-4 h-4 text-gray-500" />,
    })),
  ];

  const handleCreateShift = () => {
    setShowCreateForm(true);
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0"); // Month is 0-indexed
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const handleAssignSubmit = (data: {
    shiftName: string;
    startDate: string;
    endDate: string;
    assigneeUser: string;
  }) => {
    setShifts((prev) =>
      prev.map((shift) =>
        shift.name.toLowerCase() === data.shiftName.toLowerCase()
          ? {
            ...shift,
            assignedUser: [
              ...(shift.assignedUser || []),
              {
                id: Date.now(),
                name: `${data.assigneeUser} (${formatDate(data.startDate)} → ${formatDate(data.endDate)})`, // ✅ formatted
              },
            ],
          }
          : shift
      )
    );
    setShowAssignForm(false);
  };


  //  Add these new states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [shiftToDelete, setShiftToDelete] = useState<string | null>(null);
  const handleDelete = (id: string) => {
    setShifts((prev) => prev.filter((s) => s.id !== id));
  };



  const handleEdit = (shift: Shift) => {
    setEditShift(shift);
    setShowCreateForm(true);
  };

  const projectTitleBtn = [
    {
      name: "Create Shift",
      icon: <FiPlus />,
      onClick: () => handleCreateShift()
    },
    {
      name: "Assignee Shift",
      icon: <FiPlus />,
      onClick: () => handleAssignShift()
    },
  ]

  // delete user from shift
  const handleRemoveUser = (shiftId: string, userId: number) => {
    setShifts((prev) =>
      prev.map((s) =>
        s.id === shiftId
          ? {
            ...s,
            assignedUser: s.assignedUser?.filter((u) => u.id !== userId),
          }
          : s
      )
    );

    // update popup
    if (activeShift?.id === shiftId) {
      setActiveShift({
        ...activeShift,
        assignedUser: activeShift.assignedUser?.filter((u) => u.id !== userId),
      });
    }
  };

  return (
    <div
      className="w-screen h-screen overflow-hidden flex"
      style={{ backgroundColor: isDark ? colors.dark.lightBg : colors.light.lightBg }} // Dark/Light BG
    >
      <Sidebar />
      <div className="flex-1 flex flex-col relative min-w-0 w-full">
        <Header />
        <div className='border-t-2 border-b-2 border-l-2 border-red-600 flex-1 m-1 overflow-hidden flex flex-col relative'>
          <div className=' border-b-gray-400 border-b-[0.5px] px-5 py-1 h-fit' style={{ borderBottomColor: isDark ? colors.dark.text : undefined }}>
            <BreadcrumbsNavBar />
          </div>
          <div
            className='mx-5 mt-5 px-3 py-2 rounded shadow bg-black h-fit'
            style={{
              backgroundColor: isDark ? colors.dark.sidebar : undefined
            }}
          >
            <Title projectTitleObj={projectTitleBtn} name="Ameya Shift" />
          </div>

          {/* CreateShift Modal */}
          <CreateShift
            open={showCreateForm}
            onClose={() => {
              setShowCreateForm(false);
              setEditShift(null); // reset after closing
            }}
            initialValues={editShift ? {
              id: editShift.id,
              shiftName: editShift.name,
              startTime: editShift.startTime,
              endTime: editShift.endTime,
              breakTime: parseInt(editShift.breakTime),
              gracePeriod: parseInt(editShift.gracePeriod),
              breakDuration: parseInt(editShift.breakTime),
              gracePeriodMinutes: parseInt(editShift.gracePeriod),
            } : undefined}
            onSubmit={(data) => {
              // check if we're editing an existing shift
              if (editShift) {
                setShifts((prev) =>
                  prev.map((s) =>
                    s.id === editShift.id
                      ? {
                        ...s,
                        name: data.shiftName,
                        startTime: data.startTime,
                        endTime: data.endTime,
                        breakTime: `${data.breakTime} Minute`,
                        gracePeriod: `${data.gracePeriod} Minutes`,
                      }
                      : s
                  )
                );
              } else {
                // create new shift
                const nextId = String(shifts.length + 1);
                const newShift = {
                  id: nextId,
                  name: data.shiftName,
                  startTime: data.startTime,
                  endTime: data.endTime,
                  breakTime: `${data.breakTime} Minute`,
                  gracePeriod: `${data.gracePeriod} Minutes`,
                };
                setShifts((prev) => [...prev, newShift]);
              }

              setShowCreateForm(false);
              setEditShift(null);
            }}



          />
          {/*Assign Shift Modal */}
          <AssignShiftForm
            open={showAssignForm}
            onClose={() => setShowAssignForm(false)}
            onSubmit={handleAssignSubmit}
            shiftList={dynamicShiftList}
          />

          <div className="p-5">
            <table className="min-w-full text-left border-collapse shadow-sm">
              <thead>
                <tr style={{ backgroundColor: "#656462", color: "white" }}>
                  <th className="px-3 py-2 border-r border-gray-300 text-sm">Shift Name</th>
                  <th className="px-3 py-2 border-r border-gray-300 text-sm">Start Time</th>
                  <th className="px-3 py-2 border-r border-gray-300 text-sm">End Time</th>
                  <th className="px-3 py-2 border-r border-gray-300 text-sm">Break Time</th>
                  <th className="px-3 py-2 border-r border-gray-300 text-sm">Grace Period</th>
                  <th className="px-3 py-2 border-r border-gray-300 text-sm">Assign User</th>
                  <th className="px-3 py-2 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {shifts.map((s, i) => (
                  <tr
                    key={s.id}
                    className={`
            ${i % 2 === 0 ? "bg-white" : "bg-blue-50"}
            hover:bg-gray-100 text-gray-800 transition-colors duration-150
          `}
                    style={{ borderBottom: "1px solid #e5e7eb" }}
                  >
                    {/* Shift Name */}
                    <td className="px-3 py-2 border-r border-gray-300 text-sm capitalize">
                      <span
                        className={`px-3 py-1 border rounded text-sm font-semibold`}
                        style={{
                          ...(s.name.toLowerCase().includes("day")
                            ? {
                              backgroundColor: "#fff7e6",
                              borderColor: "#f5d48a",
                              color: "#d48a00",
                            }
                            : s.name.toLowerCase().includes("night")
                              ? {
                                backgroundColor: "#e6f2ff",
                                borderColor: "#8ec7f7",
                                color: "#0070d4",
                              }
                              : {
                                backgroundColor: "#f5f5f5",
                                borderColor: "#d1d5db",
                                color: "#374151",
                              }),
                        }}

                      >
                        {s.name}
                      </span>
                    </td>

                    {/* Other Columns */}
                    <td className="px-3 py-2 border-r border-gray-300 text-sm">{s.startTime}</td>
                    <td className="px-3 py-2 border-r border-gray-300 text-sm">{s.endTime}</td>
                    <td className="px-3 py-2 border-r border-gray-300 text-sm">{s.breakTime}</td>
                    <td className="px-3 py-2 border-r border-gray-300 text-sm">{s.gracePeriod}</td>
                    <td className="px-3 py-2 border-r border-gray-300 text-sm relative">
                      <span
                        className=" cursor-pointer"
                        onClick={() =>
                          setActiveShift(activeShift?.id === s.id ? null : s)
                        }
                      >
                        {s.assignedUser && s.assignedUser.length > 0
                          ? `${s.assignedUser.length} User${s.assignedUser.length > 1 ? "s" : ""
                          }`
                          : "No User"}
                      </span>

                      {/*Inline Popup */}
                      {activeShift?.id === s.id && (
                        <div className="absolute top-full left-0 mt-1 w-72 bg-white border shadow-lg rounded z-10 p-3">
                          <div className="text-sm">All Users</div>
                          {s.assignedUser && s.assignedUser.length > 0 ? (
                            <ul className="space-y-2 max-h-48 overflow-auto">
                              {s.assignedUser.map((u) => (
                                <li
                                  key={u.id}
                                  className="flex justify-between items-center border px-2 py-1 rounded"
                                >
                                  <span>{u.name}</span>
                                  <button
                                    onClick={() => handleRemoveUser(s.id, u.id)}
                                    className="text-red-500 hover:text-red-700"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-gray-500">No users assigned.</p>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Action Buttons */}
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-3">
                        <button
                          onClick={() => {
                            console.log("Delete clicked for:", s.id);
                            setShiftToDelete(s.id);
                            setShowDeleteModal(true);
                          }}
                          className="p-1 rounded hover:bg-blue-50 cursor-pointer" style={{ color: companyThemeColor }}
                        >
                          <Trash2 size={16} />
                        </button>

                        <DeleteConfirmation
                          open={showDeleteModal}
                          onClose={() => {
                            setShowDeleteModal(false);
                            setShiftToDelete(null);
                          }}
                          onConfirm={() => {
                            if (shiftToDelete) {
                              handleDelete(shiftToDelete); 
                            }
                            setShowDeleteModal(false);
                            setShiftToDelete(null);
                          }}
                        />


                        <button
                          onClick={() => handleEdit(s)}
                          title="Edit"
                          className="p-1 rounded hover:bg-blue-50 cursor-pointer"
                          style={{ color: companyThemeColor }}
                        >
                          <Edit size={16} />
                        </button>

                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>


        </div>
      </div>
    </div>
  );
}

