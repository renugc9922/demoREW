import { FaceDetector, FilesetResolver } from "@mediapipe/tasks-vision";
import { useAuth } from "../../auth/auth";
import type { ReactNode, FormEvent } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import {
  employee,
  initialLeaves,
  initialNotifications,
  initialTasks,
  initialAttendance,
} from "../../services/employeeService";
import type {
  EmployeeTask,
  LeaveRequest,
  TaskStatus,
} from "../../types/employee.types";
import { Icon } from "../../components/common/Icon";
import { PageHeader } from "../../components/common/PageHeader";
import { StatCard } from "../../components/common/StatCard";
import { StatusBadge } from "../../components/common/StatusBadge";
import { TaskCard } from "../../components/employee/TaskCard";

function Panel({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function Empty({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Icon name="clipboard" size={22} />
      </div>
      <b>{title}</b>
      <p>{detail}</p>
    </div>
  );
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="modal-heading">
          <h2>{title}</h2>
          <button className="icon-button" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

function TaskDetails({
  task,
  onClose,
  onSave,
}: {
  task: EmployeeTask;
  onClose: () => void;
  onSave: (status: TaskStatus, qty: number, note: string) => void;
}) {
  const [status, setStatus] = useState<TaskStatus>(task.status);
  const [qty, setQty] = useState(String(task.completedQty));
  const [note, setNote] = useState(task.workNotes ?? "");

  const completedQty = Math.max(
    0,
    Math.min(task.expectedQty, Number(qty) || 0),
  );

  return (
    <Modal title="Task details" onClose={onClose}>
      <div className="detail-id">
        {task.id} · {task.workOrder}
      </div>

      <h3 className="modal-task-title">{task.title}</h3>
      <p className="modal-copy">{task.instructions}</p>

      <div className="detail-grid">
        <div>
          <small>Priority</small>
          <StatusBadge>{task.priority}</StatusBadge>
        </div>

        <div>
          <small>Deadline</small>
          <b>{task.dueDate}</b>
        </div>

        <div>
          <small>Department</small>
          <b>{task.department}</b>
        </div>

        <div>
          <small>Expected quantity</small>
          <b>{task.expectedQty}</b>
        </div>

        <div>
          <small>Completed quantity</small>
          <b>{task.completedQty}</b>
        </div>

        <div>
          <small>Remaining quantity</small>
          <b>{Math.max(0, task.expectedQty - task.completedQty)}</b>
        </div>
      </div>

      {task.feedback && (
        <div className="form-hint">
          <b>Feedback:</b> {task.feedback}
        </div>
      )}

      <label className="field-label">
        Update status
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as TaskStatus)}
        >
          <option>Pending</option>
          <option>In Progress</option>
          <option>Blocked</option>
          <option>Under Review</option>
          <option>Completed</option>
        </select>
      </label>

      <label className="field-label">
        Completed quantity
        <input
          type="number"
          min="0"
          max={task.expectedQty}
          value={qty}
          onChange={(e) => {
            const value = e.target.value;

            if (value === "") {
              setQty("");
              return;
            }

            const number = Number(value);

            if (Number.isFinite(number)) {
              setQty(String(Math.max(0, Math.min(task.expectedQty, number))));
            }
          }}
        />
      </label>

      <label className="field-label">
        Work notes
        <textarea
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Add progress notes or report an issue..."
        />
      </label>

      <div className="modal-actions">
        <button className="btn btn-secondary" onClick={onClose}>
          Cancel
        </button>

        <button
          className="btn btn-primary"
          onClick={() => onSave(status, completedQty, note)}
        >
          Save update
        </button>
      </div>

      <p className="form-hint">
        Demo interaction: updates are local to this preview and are not sent to
        a server.
      </p>
    </Modal>
  );
}

export function EmployeeDashboard() {
  const { user } = useAuth();

  // Employee name and initials
  const employeeName = user?.name ?? "Employee";
  const employeeId = user?.employeeId ?? "—";

  const initials = employeeName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // Dashboard state
  const [tasks, setTasks] = useState(initialTasks);
  const [selected, setSelected] = useState<EmployeeTask | null>(null);

  // Show only tasks assigned to the logged-in employee
  const assignedTasks = tasks.filter(
    (task) => task.employeeId === user?.employeeId,
  );

  // Use the computer's local date (not UTC) for task filtering
  const now = new Date();

  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");

  const currentHour = now.getHours();

  const greeting =
    currentHour < 12
      ? "Good morning"
      : currentHour < 17
        ? "Good afternoon"
        : "Good evening";

  const formattedDate = now.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  // Today's tasks for this employee
  const todaysTasks = assignedTasks.filter(
    (t) =>
      t.dueDate === today &&
      ["Pending", "In Progress", "Blocked"].includes(t.status),
  );

  // Employee-specific task statistics
  const totalTasks = assignedTasks.length;

  const pendingTasks = assignedTasks.filter(
    (t) => t.status === "Pending",
  ).length;

  const inProgressTasks = assignedTasks.filter(
    (t) => t.status === "In Progress",
  ).length;

  const completedTasks = assignedTasks.filter(
    (t) => t.status === "Completed",
  ).length;

  const blockedTasks = assignedTasks.filter(
    (t) => t.status === "Blocked",
  ).length;

  // Upcoming deadlines for this employee
  const upcomingTasks = assignedTasks
    .filter((t) => t.status !== "Completed" && t.dueDate >= today)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 3);

  // Monthly attendance
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const monthlyAttendance = initialAttendance.filter((record) => {
    const recordDate = new Date(record.date + "T00:00:00");

    return (
      recordDate.getMonth() === currentMonth &&
      recordDate.getFullYear() === currentYear
    );
  });

  const workingDays = monthlyAttendance.filter((record) =>
    ["Present", "Late", "Half Day"].includes(record.status),
  ).length;

  const totalRecordedDays = monthlyAttendance.filter((record) =>
    ["Present", "Late", "Half Day", "Absent"].includes(record.status),
  ).length;

  const attendancePercentage =
    totalRecordedDays > 0
      ? Math.round((workingDays / totalRecordedDays) * 100)
      : 0;

  return (
    <>
      <PageHeader
        title={`${greeting}, ${employeeName}`}
        description="Here's your workday at a glance. Stay on top of your tasks and updates."
        action={
          <span className="date-chip">
            <Icon name="calendar" size={15} />
            {formattedDate}
          </span>
        }
      />

      {/* Employee Information */}
      <div className="welcome-strip">
        <div className="welcome-avatar">{initials}</div>

        <div>
          <b>Welcome back, {employeeName}</b>

          <p>
            {employeeId} · {user?.designation ?? "Designation not assigned"} ·{" "}
            {user?.department ?? "Department not assigned"} ·{" "}
            {user?.shift ?? "Shift not assigned"}
          </p>
        </div>

        <span className="online-indicator">
          <i /> On shift
        </span>
      </div>

      {/* Dashboard Statistics */}
      <div className="stats-grid">
        <StatCard
          label="Assigned tasks"
          value={totalTasks}
          detail={`${pendingTasks} pending tasks`}
          icon={<Icon name="tasks" />}
        />

        <StatCard
          label="In progress"
          value={inProgressTasks}
          detail={`${blockedTasks} blocked tasks`}
          icon={<Icon name="clock" />}
          tone="purple"
        />

        <StatCard
          label="Completed"
          value={completedTasks}
          detail="Tasks completed this period"
          icon={<Icon name="check" />}
          tone="green"
        />

        <StatCard
          label="Attendance this month"
          value={`${attendancePercentage}%`}
          detail={`${workingDays} of ${totalRecordedDays} recorded days`}
          icon={<Icon name="calendar" />}
          tone="amber"
        />
      </div>

      {/* Dashboard Content */}
      <div className="dashboard-grid">
        <div className="dashboard-main">
          <Panel
            title="Today's tasks"
            subtitle="Work assigned to you for today"
            action={
              <Link className="text-link" to="/employee/tasks">
                View all <Icon name="arrow" size={14} />
              </Link>
            }
          >
            <div className="task-list">
              {todaysTasks.slice(0, 3).map((t) => (
                <TaskCard key={t.id} task={t} onOpen={() => setSelected(t)} />
              ))}
            </div>

            {!todaysTasks.length && (
              <Empty
                title="You're all caught up"
                detail="There are no active tasks due today."
              />
            )}
          </Panel>

          <Panel title="Upcoming deadlines" subtitle="Your next task due dates">
            <div className="deadline-list">
              {upcomingTasks.map((t) => (
                <div className="deadline-row" key={t.id}>
                  <div className="deadline-date">
                    <b>{new Date(t.dueDate + "T00:00:00").getDate()}</b>
                    <small>
                      {new Date(t.dueDate + "T00:00:00").toLocaleDateString(
                        "en-IN",
                        {
                          month: "short",
                        },
                      )}
                    </small>
                  </div>

                  <div className="deadline-info">
                    <b>{t.title}</b>
                    <small>
                      {t.workOrder} · {t.id}
                    </small>
                  </div>

                  <StatusBadge>{t.priority}</StatusBadge>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <div className="dashboard-side">
          <Panel title="Attendance today" subtitle="Your attendance overview">
            <div className="attendance-summary">
              <div className="attendance-state">
                <span className="check-circle">
                  <Icon name="check" />
                </span>

                <div>
                  <b>Checked in</b>
                  <small>Today at 9:04 AM</small>
                </div>

                <StatusBadge>Present</StatusBadge>
              </div>

              <div className="time-pair">
                <div>
                  <small>Check-in</small>
                  <b>09:04 AM</b>
                </div>

                <div>
                  <small>Check-out</small>
                  <b>-- : --</b>
                </div>
              </div>

              <div className="hours-progress">
                <div>
                  <span>Working hours</span>
                  <b>6h 32m / 8h</b>
                </div>

                <div className="progress-track">
                  <span style={{ width: "82%" }} />
                </div>
              </div>

              <Link className="text-link" to="/employee/attendance">
                View attendance <Icon name="arrow" size={14} />
              </Link>
            </div>
          </Panel>

          <Panel
            title="Recent updates"
            subtitle="Latest notifications"
            action={
              <Link className="text-link" to="/employee/notifications">
                See all
              </Link>
            }
          >
            <div className="mini-notifications">
              {initialNotifications.slice(0, 3).map((n) => (
                <div className="mini-notification" key={n.id}>
                  <span
                    className={`notification-dot ${n.category.toLowerCase()}`}
                  />

                  <div>
                    <b>{n.title}</b>
                    <p>{n.message}</p>
                    <small>{n.time}</small>
                  </div>

                  {!n.read && <i />}
                </div>
              ))}
            </div>
          </Panel>

          <div className="quick-link-card">
            <div className="quick-icon">
              <Icon name="calendar" />
            </div>

            <div>
              <b>Planning time off?</b>
              <p>Submit a leave request for manager approval.</p>

              <Link to="/employee/leave">
                Apply for leave <Icon name="arrow" size={13} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {selected && (
        <TaskDetails
          task={selected}
          onClose={() => setSelected(null)}
          onSave={(status, qty, note) => {
            setTasks((old) =>
              old.map((t) =>
                t.id === selected.id
                  ? {
                      ...t,
                      status,
                      completedQty: qty,
                      workNotes: note,
                    }
                  : t,
              ),
            );

            setSelected(null);
          }}
        />
      )}
    </>
  );
}

export function MyTasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState(initialTasks);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<EmployeeTask | null>(null);
  const [notice, setNotice] = useState("");

  const assignedTasks = useMemo(
    () => tasks.filter((t) => t.employeeId === user?.employeeId),
    [tasks, user?.employeeId],
  );

  const filtered = useMemo(
    () =>
      assignedTasks.filter(
        (t) =>
          (filter === "All" || t.status === filter) &&
          `${t.title} ${t.id} ${t.workOrder}`
            .toLowerCase()
            .includes(search.toLowerCase()),
      ),
    [assignedTasks, filter, search],
  );

  return (
    <>
      <PageHeader
        title="My Tasks"
        description="View your assigned work, update progress and submit tasks for review."
      />

      <div className="stats-grid compact-stats">
        <StatCard
          label="Total assigned"
          value={assignedTasks.length}
          detail="All assigned work orders"
          icon={<Icon name="clipboard" />}
        />

        <StatCard
          label="Pending"
          value={assignedTasks.filter((t) => t.status === "Pending").length}
          detail="Awaiting your start"
          icon={<Icon name="clock" />}
          tone="amber"
        />

        <StatCard
          label="In progress"
          value={assignedTasks.filter((t) => t.status === "In Progress").length}
          detail="Currently being worked on"
          icon={<Icon name="tasks" />}
          tone="purple"
        />

        <StatCard
          label="Completed"
          value={assignedTasks.filter((t) => t.status === "Completed").length}
          detail="Finished assignments"
          icon={<Icon name="check" />}
          tone="green"
        />
      </div>

      {notice && (
        <div className="inline-success">
          <Icon name="check" />
          {notice}
          <button onClick={() => setNotice("")}>
            <Icon name="close" size={15} />
          </button>
        </div>
      )}

      <Panel
        title="Assigned work orders"
        subtitle={`${filtered.length} tasks shown`}
      >
        <div className="toolbar">
          <div className="search-box">
            <Icon name="search" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks or work orders..."
            />
          </div>

          <div className="filter-tabs">
            {[
              "All",
              "Pending",
              "In Progress",
              "Blocked",
              "Completed",
              "Under Review",
            ].map((f) => (
              <button
                key={f}
                className={filter === f ? "selected" : ""}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {filtered.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Task / Work order</th>
                  <th>Priority</th>
                  <th>Due date</th>
                  <th>Progress</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>

              <tbody>
                {filtered.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <b>{t.title}</b>
                      <small>
                        {t.id} · {t.workOrder}
                      </small>
                    </td>

                    <td>
                      <StatusBadge>{t.priority}</StatusBadge>
                    </td>

                    <td>
                      {new Date(t.dueDate + "T00:00:00").toLocaleDateString(
                        "en-IN",
                        { day: "2-digit", month: "short", year: "numeric" },
                      )}
                    </td>

                    <td>
                      <div className="table-progress">
                        <div className="progress-track">
                          <span
                            style={{
                              width: `${(t.completedQty / t.expectedQty) * 100}%`,
                            }}
                          />
                        </div>
                        <small>
                          {t.completedQty}/{t.expectedQty}
                        </small>
                      </div>
                    </td>

                    <td>
                      <StatusBadge>{t.status}</StatusBadge>
                    </td>

                    <td>
                      <button
                        className="btn btn-table"
                        onClick={() => setSelected(t)}
                      >
                        Update
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            title="No tasks found"
            detail="Try changing your search or status filter."
          />
        )}
      </Panel>

      {selected && (
        <TaskDetails
          task={selected}
          onClose={() => setSelected(null)}
          onSave={(status, qty, note) => {
            setTasks((old) =>
              old.map((t) =>
                t.id === selected.id
                  ? { ...t, status, completedQty: qty, workNotes: note }
                  : t,
              ),
            );

            setSelected(null);
            setNotice("Task update saved in this demo preview.");
          }}
        />
      )}
    </>
  );
}

export function MyAttendance() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [sent, setSent] = useState(false);
  const [attendanceRecords, setAttendanceRecords] = useState(initialAttendance);
  const registeredFace = sessionStorage.getItem("workforge_registered_face");

  const [correctionDate, setCorrectionDate] = useState("");
  const [correctionType, setCorrectionType] = useState("Missed check-in");

  const date = new Date();

  const today = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

  const todayRecord = attendanceRecords.find((record) => record.date === today);

  const formatTime = (date: Date) =>
    date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

  const parseTime = (time: string) => {
    const [clock, period] = time.split(" ");
    let [hours, minutes] = clock.split(":").map(Number);

    if (period === "PM" && hours !== 12) hours += 12;
    if (period === "AM" && hours === 12) hours = 0;

    return hours * 60 + minutes;
  };

  const calculateWorkingHours = (
    checkIn: string | null,
    checkOut: string | null,
    lunchStart: string | null,
    lunchEnd: string | null,
  ) => {
    if (!checkIn) return 0;

    const endTime = checkOut ?? formatTime(new Date());

    let totalMinutes = parseTime(endTime) - parseTime(checkIn);

    if (lunchStart) {
      const breakEnd = lunchEnd ?? formatTime(new Date());
      const breakMinutes = parseTime(breakEnd) - parseTime(lunchStart);

      totalMinutes -= Math.max(0, breakMinutes);
    }

    return Math.max(0, totalMinutes / 60);
  };

  const formatWorkingHours = (hours: number) => {
    const totalMinutes = Math.round(hours * 60);

    return `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`;
  };

  const handleCheckIn = () => {
    const registeredFace = sessionStorage.getItem("workforge_registered_face");

    if (!registeredFace) {
      navigate("/employee/profile");
      return;
    }

    navigate("/employee/profile", {
      state: { mode: "verify" },
    });
  };
  /*const handleCheckIn = () => {
    const checkInTime = formatTime(new Date());

    setAttendanceRecords((current) => {
      if (current.some((record) => record.date === today)) {
        return current.map((record) =>
          record.date === today
            ? {
                ...record,
                checkIn: checkInTime,
                status: "Present" as const,
              }
            : record,
        );
      }

      return [
        ...current,
        {
          id: `ATT-${Date.now()}`,
          date: today,
          checkIn: checkInTime,
          lunchStart: null,
          lunchEnd: null,
          checkOut: null,
          status: "Present" as const,
          workingHours: 0,
        },
      ];
    });
  };*/

  const handleLunchStart = () => {
    const lunchStart = formatTime(new Date());

    setAttendanceRecords((current) =>
      current.map((record) =>
        record.date === today ? { ...record, lunchStart } : record,
      ),
    );
  };

  const handleLunchEnd = () => {
    setAttendanceRecords((current) =>
      current.map((record) =>
        record.date === today && record.lunchStart && !record.lunchEnd
          ? { ...record, lunchEnd: formatTime(new Date()) }
          : record,
      ),
    );
  };

  const handleCheckOut = () => {
    const checkOut = formatTime(new Date());

    setAttendanceRecords((current) =>
      current.map((record) => {
        if (record.date !== today) return record;

        const hours = calculateWorkingHours(
          record.checkIn,
          checkOut,
          record.lunchStart,
          record.lunchEnd,
        );

        return {
          ...record,
          checkOut,
          workingHours: hours,
        };
      }),
    );
  };

  const monthlyRecords = attendanceRecords.filter((record) => {
    const recordDate = new Date(`${record.date}T00:00:00`);

    return (
      recordDate.getMonth() === date.getMonth() &&
      recordDate.getFullYear() === date.getFullYear()
    );
  });

  const presentDays = monthlyRecords.filter(
    (record) => record.status === "Present",
  ).length;

  const absentDays = monthlyRecords.filter(
    (record) => record.status === "Absent",
  ).length;

  const lateDays = monthlyRecords.filter(
    (record) => record.status === "Late",
  ).length;

  const attendanceRate = monthlyRecords.length
    ? Math.round(((presentDays + lateDays) / monthlyRecords.length) * 100)
    : 0;

  const todayHours = todayRecord
    ? calculateWorkingHours(
        todayRecord.checkIn,
        todayRecord.checkOut,
        todayRecord.lunchStart,
        todayRecord.lunchEnd,
      )
    : 0;

  const isCheckedIn = Boolean(todayRecord?.checkIn);
  const hasRegisteredFace = Boolean(registeredFace);
  const isCheckedOut = Boolean(todayRecord?.checkOut);
  const isOnLunch = Boolean(todayRecord?.lunchStart && !todayRecord?.lunchEnd);

  const sortedRecords = [...attendanceRecords].sort((a, b) =>
    b.date.localeCompare(a.date),
  );

  const formatDate = (value: string) =>
    new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  return (
    <>
      <PageHeader
        title="My Attendance"
        description="Review your attendance records, working hours and correction requests."
        action={
          <button
            className="btn btn-secondary"
            onClick={() => {
              setCorrectionDate(today);
              setOpen(true);
            }}
          >
            <Icon name="plus" size={16} /> Request correction
          </button>
        }
      />

      <div className="stats-grid">
        <StatCard
          label="Present days"
          value={String(presentDays)}
          detail="This month"
          icon={<Icon name="check" />}
          tone="green"
        />

        <StatCard
          label="Absent days"
          value={String(absentDays)}
          detail="This month"
          icon={<Icon name="calendar" />}
          tone="amber"
        />

        <StatCard
          label="Late arrivals"
          value={String(lateDays)}
          detail="This month"
          icon={<Icon name="clock" />}
          tone="purple"
        />

        <StatCard
          label="Attendance rate"
          value={`${attendanceRate}%`}
          detail={`${monthlyRecords.length} recorded days`}
          icon={<Icon name="tasks" />}
        />
      </div>

      <div className="two-column">
        <Panel title="Today's attendance" subtitle={formatDate(today)}>
          {!hasRegisteredFace && (
            <div className="info-note">
              <Icon name="alert" />
              Please register your face in My Profile before attempting
              attendance verification.
            </div>
          )}

          {hasRegisteredFace && (
            <div className="inline-success">
              <Icon name="check" />
              Face registration photo found in this browser session.
            </div>
          )}
          <div className="attendance-large">
            <span className="check-circle">
              <Icon name="check" />
            </span>

            <div>
              <b>
                {isCheckedOut
                  ? "Shift completed"
                  : isCheckedIn
                    ? isOnLunch
                      ? "You're on lunch break"
                      : "You're checked in"
                    : "You haven't checked in yet"}
              </b>
              <p>
                {isCheckedIn
                  ? "Your attendance is being tracked."
                  : "Check in to record your attendance."}
              </p>
            </div>

            <StatusBadge>{todayRecord?.status ?? "Not checked in"}</StatusBadge>
          </div>

          <div className="time-cards">
            <div>
              <small>Check-in time</small>
              <b>{todayRecord?.checkIn ?? "--:--"}</b>
              <span>{isCheckedIn ? "Recorded" : "Not recorded"}</span>
            </div>

            <div>
              <small>Check-out time</small>
              <b>{todayRecord?.checkOut ?? "--:--"}</b>
              <span>{isCheckedOut ? "Recorded" : "Not checked out"}</span>
            </div>

            <div>
              <small>Working hours</small>
              <b>{formatWorkingHours(todayHours)}</b>
              <span>Excluding lunch</span>
            </div>
          </div>

          <div className="modal-actions">
            <button
              className="btn btn-primary"
              disabled={isCheckedIn}
              onClick={handleCheckIn}
            >
              <Icon name="check" size={16} /> Check in
            </button>

            <button
              className="btn btn-secondary"
              disabled={!isCheckedIn || isCheckedOut || isOnLunch}
              onClick={handleLunchStart}
            >
              Lunch start
            </button>

            <button
              className="btn btn-secondary"
              disabled={!isOnLunch}
              onClick={handleLunchEnd}
            >
              Lunch end
            </button>

            <button
              className="btn btn-primary"
              disabled={!isCheckedIn || isCheckedOut || isOnLunch}
              onClick={handleCheckOut}
            >
              Check out
            </button>
          </div>

          <div className="info-note">
            <Icon name="alert" />
            Face recognition and GPS verification are not connected yet. These
            attendance actions currently run only in the frontend demo.
          </div>
        </Panel>

        <Panel
          title="Attendance requests"
          subtitle="Track your submitted corrections"
        >
          <div className="request-row">
            <div>
              <b>AR-0024 · Missed punch correction</b>
              <small>22 October 2026 · Check-out time adjustment</small>
            </div>
            <StatusBadge>Pending</StatusBadge>
          </div>

          {sent && (
            <div className="request-row">
              <div>
                <b>New attendance correction</b>
                <small>
                  {correctionDate} · {correctionType} · {reason}
                </small>
              </div>
              <StatusBadge>Pending</StatusBadge>
            </div>
          )}
        </Panel>
      </div>

      <Panel title="Attendance history" subtitle="Your recent daily records">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Check-in</th>
                <th>Lunch start</th>
                <th>Lunch end</th>
                <th>Check-out</th>
                <th>Working hours</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {sortedRecords.map((record) => {
                const hours = calculateWorkingHours(
                  record.checkIn,
                  record.checkOut,
                  record.lunchStart,
                  record.lunchEnd,
                );

                return (
                  <tr key={record.id}>
                    <td>{formatDate(record.date)}</td>
                    <td>{record.checkIn ?? "—"}</td>
                    <td>{record.lunchStart ?? "—"}</td>
                    <td>{record.lunchEnd ?? "—"}</td>
                    <td>{record.checkOut ?? "—"}</td>
                    <td>{formatWorkingHours(hours)}</td>
                    <td>
                      <StatusBadge>{record.status}</StatusBadge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {!sortedRecords.length && (
            <p className="empty-copy">No attendance records available.</p>
          )}
        </div>
      </Panel>

      {open && (
        <Modal
          title="Attendance correction request"
          onClose={() => setOpen(false)}
        >
          <label className="field-label">
            Date
            <input
              type="date"
              value={correctionDate}
              onChange={(e) => setCorrectionDate(e.target.value)}
            />
          </label>

          <label className="field-label">
            Request type
            <select
              value={correctionType}
              onChange={(e) => setCorrectionType(e.target.value)}
            >
              <option>Missed check-in</option>
              <option>Missed check-out</option>
              <option>Incorrect attendance status</option>
            </select>
          </label>

          <label className="field-label">
            Reason
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain the correction needed..."
            />
          </label>

          <div className="modal-actions">
            <button
              className="btn btn-secondary"
              onClick={() => setOpen(false)}
            >
              Cancel
            </button>

            <button
              className="btn btn-primary"
              disabled={!reason.trim() || !correctionDate}
              onClick={() => {
                setSent(true);
                setReason("");
                setOpen(false);
              }}
            >
              Submit request
            </button>
          </div>

          <p className="form-hint">
            Demo only. Your request is not sent to management or saved to a
            server.
          </p>
        </Modal>
      )}
    </>
  );
}

export function ApplyLeave() {
  const [leaves, setLeaves] = useState<LeaveRequest[]>(initialLeaves);
  const [type, setType] = useState("Casual Leave");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const days =
    from && to && to >= from
      ? Math.floor(
          (new Date(to + "T00:00:00").getTime() -
            new Date(from + "T00:00:00").getTime()) /
            86400000,
        ) + 1
      : 0;

  const submit = (e: FormEvent) => {
    e.preventDefault();

    if (!from || !to || !reason.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    if (to < from) {
      setError("End date cannot be earlier than start date.");
      return;
    }

    setLeaves((old) => [
      {
        id: `LR-${String(100 + old.length + 1).padStart(4, "0")}`,
        type,
        from,
        to,
        days,
        reason,
        status: "Pending",
      },
      ...old,
    ]);

    setSuccess(true);
    setError("");
    setFrom("");
    setTo("");
    setReason("");
  };

  return (
    <>
      <PageHeader
        title="Apply for Leave"
        description="Submit time-off requests and track their approval status."
      />

      <div className="leave-layout">
        <div>
          <Panel
            title="New leave request"
            subtitle="Provide the details of your requested time off."
          >
            <form className="leave-form" onSubmit={submit}>
              <label className="field-label">
                Leave type <span>*</span>
                <select value={type} onChange={(e) => setType(e.target.value)}>
                  <option>Casual Leave</option>
                  <option>Sick Leave</option>
                  <option>Earned Leave</option>
                  <option>Unpaid Leave</option>
                  <option>Other</option>
                </select>
              </label>

              <div className="form-grid">
                <label className="field-label">
                  From date <span>*</span>
                  <input
                    type="date"
                    value={from}
                    min="2026-10-29"
                    onChange={(e) => setFrom(e.target.value)}
                  />
                </label>

                <label className="field-label">
                  To date <span>*</span>
                  <input
                    type="date"
                    value={to}
                    min={from || "2026-10-29"}
                    onChange={(e) => setTo(e.target.value)}
                  />
                </label>
              </div>

              <div className="days-preview">
                <div className="days-icon">
                  <Icon name="calendar" />
                </div>
                <div>
                  <b>
                    {days || "—"} {days === 1 ? "day" : "days"}
                  </b>
                  <small>Requested leave duration</small>
                </div>
              </div>

              <label className="field-label">
                Reason for leave <span>*</span>
                <textarea
                  rows={4}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Briefly explain the reason for your leave..."
                />
              </label>

              {error && (
                <div className="inline-error">
                  <Icon name="alert" />
                  {error}
                </div>
              )}

              {success && (
                <div className="inline-success">
                  <Icon name="check" /> Leave request added to your demo request
                  history.
                </div>
              )}

              <div className="form-footer">
                <span className="form-hint">Fields marked * are required.</span>
                <button className="btn btn-primary" type="submit">
                  <Icon name="plus" size={16} /> Submit request
                </button>
              </div>
            </form>
          </Panel>
        </div>

        <div className="leave-side">
          <Panel
            title="Leave balance"
            subtitle="Illustrative balance · confirm with HR"
          >
            <div className="leave-balance">
              {[
                ["Casual leave", "6", "12", "50%"],
                ["Sick leave", "4", "8", "50%"],
                ["Earned leave", "8", "15", "53%"],
              ].map((r) => (
                <div key={r[0]}>
                  <span>{r[0]}</span>
                  <b>
                    {r[1]} <small>/ {r[2]} days</small>
                  </b>
                  <div className="progress-track">
                    <span style={{ width: r[3] }} />
                  </div>
                </div>
              ))}
            </div>

            <p className="form-hint">
              Balances are sample values and are not connected to company
              policy.
            </p>
          </Panel>

          <div className="info-note">
            <Icon name="alert" />
            <div>
              <b>Before you submit</b>
              <p>
                Your leave is not approved until an authorised manager reviews
                it.
              </p>
            </div>
          </div>
        </div>
      </div>

      <Panel
        title="Leave request history"
        subtitle="Your recent and previous leave applications"
      >
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Request ID</th>
                <th>Leave type</th>
                <th>Dates</th>
                <th>Duration</th>
                <th>Reason</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {leaves.map((l) => (
                <tr key={l.id}>
                  <td>
                    <b>{l.id}</b>
                  </td>
                  <td>{l.type}</td>
                  <td>
                    {l.from} – {l.to}
                  </td>
                  <td>{l.days} day(s)</td>
                  <td>{l.reason}</td>
                  <td>
                    <StatusBadge>{l.status}</StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}

export function MySalary() {
  const [show, setShow] = useState(false);

  return (
    <>
      <PageHeader
        title="My Salary"
        description="View your permitted salary information, statements and payment records."
      />

      <div className="info-note">
        <Icon name="alert" />
        <span>
          Salary figures below are illustrative placeholders. Actual salary
          details must come from an authorised payroll API.
        </span>
      </div>

      <div className="salary-highlight">
        <div>
          <small>Monthly gross salary</small>
          <h2>₹ 28,500</h2>
          <span>Illustrative amount · October 2026</span>
        </div>
        <div className="salary-icon">
          <Icon name="wallet" size={30} />
        </div>
      </div>

      <div className="stats-grid compact-stats">
        <StatCard
          label="Pay basis"
          value="Monthly"
          detail="Salary type"
          icon={<Icon name="calendar" />}
        />

        <StatCard
          label="Pay period"
          value="October"
          detail="2026"
          icon={<Icon name="clock" />}
          tone="purple"
        />

        <StatCard
          label="Payment status"
          value="Pending"
          detail="Illustrative status"
          icon={<Icon name="alert" />}
          tone="amber"
        />
      </div>

      <Panel
        title="Salary breakdown"
        subtitle="Illustrative breakdown only"
        action={
          <button
            className="btn btn-secondary btn-small"
            onClick={() => setShow(!show)}
          >
            <Icon name="eye" size={15} />
            {show ? "Hide" : "Show"} details
          </button>
        }
      >
        <div className="salary-lines">
          {[
            ["Basic pay", "₹ 18,000"],
            ["House rent allowance", "₹ 6,000"],
            ["Other allowances", "₹ 4,500"],
            ["Gross salary", "₹ 28,500"],
            ["Attendance adjustments", "—"],
            ["Deductions", "—"],
          ].map((r) => (
            <div key={r[0]}>
              <span>{r[0]}</span>
              <b>{show ? r[1] : "••••••"}</b>
            </div>
          ))}
        </div>
      </Panel>

      <Panel
        title="Payslips & payment history"
        subtitle="Available monthly statements"
      >
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Pay period</th>
                <th>Statement</th>
                <th>Payment date</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>

            <tbody>
              {[
                ["October 2026", "Not available", "—", "Pending"],
                ["September 2026", "Demo payslip", "30 Sep 2026", "Paid"],
                ["August 2026", "Demo payslip", "31 Aug 2026", "Paid"],
              ].map((r) => (
                <tr key={r[0]}>
                  <td>
                    <b>{r[0]}</b>
                  </td>
                  <td>{r[1]}</td>
                  <td>{r[2]}</td>
                  <td>
                    <StatusBadge>{r[3]}</StatusBadge>
                  </td>
                  <td>
                    {r[1] === "Demo payslip" && (
                      <button
                        className="btn btn-table"
                        onClick={() =>
                          alert(
                            "Payslip download will be available after payroll API integration.",
                          )
                        }
                      >
                        View
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}

export function MyProfile() {
  const location = useLocation();

  const isVerificationMode = location.state?.mode === "verify";
  const { user } = useAuth();

  const employeeName = user?.name ?? employee.name;
  const employeeId = user?.employeeId ?? employee.id;
  const designation = user?.designation ?? employee.role;
  const department = user?.department ?? employee.department;
  const employeeEmail = user?.email ?? employee.email;

  const initials = employeeName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const [editing, setEditing] = useState(false);
  const [phone, setPhone] = useState(employee.phone);
  const [email, setEmail] = useState(employeeEmail);
  const [message, setMessage] = useState("");

  // Face registration states
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const faceDetectorRef = useRef<FaceDetector | null>(null);

  const [detectorReady, setDetectorReady] = useState(false);
  const [faceCount, setFaceCount] = useState(0);
  const [detectionError, setDetectionError] = useState("");
  const [cameraActive, setCameraActive] = useState(false);
  const [facePhoto, setFacePhoto] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState("");
  const [faceMessage, setFaceMessage] = useState("");

  // Stop the camera when leaving the Profile page
  useEffect(() => {
    let cancelled = false;
    let detector: FaceDetector | null = null;

    const initializeDetector = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm",
        );

        detector = await FaceDetector.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite",
            delegate: "CPU",
          },
          runningMode: "VIDEO",
          minDetectionConfidence: 0.6,
        });

        if (cancelled) {
          detector.close();
          return;
        }

        faceDetectorRef.current = detector;
        setDetectorReady(true);
      } catch (error) {
        console.error("Face detector initialization error:", error);
        setDetectionError(
          "Face detection could not be initialized. Please refresh the page and try again.",
        );
      }
    };

    initializeDetector();

    return () => {
      cancelled = true;
      faceDetectorRef.current?.close();
      faceDetectorRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!cameraActive || !detectorReady) return;

    const interval = window.setInterval(() => {
      const video = videoRef.current;
      const detector = faceDetectorRef.current;

      if (
        !video ||
        !detector ||
        video.readyState < 2 ||
        video.videoWidth === 0
      ) {
        return;
      }

      try {
        const results = detector.detectForVideo(video, performance.now());

        setFaceCount(results.detections.length);
      } catch (error) {
        console.error("Face detection error:", error);
        setDetectionError("Face detection encountered an error.");
      }
    }, 200);

    return () => window.clearInterval(interval);
  }, [cameraActive, detectorReady]);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setCameraActive(false);
  };

  const startCamera = async () => {
    setCameraError("");
    setFaceMessage("");
    setFacePhoto(null);

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          "Camera access is not supported by this browser. Please use a supported browser and HTTPS or localhost.",
        );
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: { ideal: "user" },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraActive(true);
      } else {
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setCameraError(
          "Camera preview could not be started. Please try again.",
        );
      }
    } catch (error) {
      console.error("Camera access error:", error);

      setCameraError(
        "Unable to access the camera. Please allow camera permission and check that your camera is connected and not being used by another application.",
      );
    }
  };

  const captureFace = () => {
    const video = videoRef.current;

    if (faceCount !== 1) {
      setCameraError(
        faceCount === 0
          ? "No face detected. Please position your face in front of the camera."
          : "Multiple faces detected. Please ensure only one person is visible.",
      );
      return;
    }
    if (!video || !video.videoWidth || !video.videoHeight) {
      setCameraError("Camera is not ready. Please wait and try again.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    if (!context) {
      setCameraError("Unable to capture the image. Please try again.");
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    const capturedImage = canvas.toDataURL("image/jpeg", 0.9);

    setFacePhoto(capturedImage);
    sessionStorage.setItem("workforge_registered_face", capturedImage);
    setFaceMessage(
      "Photo captured in this browser session. Secure face registration is not connected yet.",
    );

    stopCamera();
  };

  return (
    <>
      <PageHeader
        title="My Profile & Documents"
        description="View your employment information and manage permitted personal details."
        action={
          <button
            className="btn btn-primary"
            onClick={() => setEditing(!editing)}
          >
            <Icon name="user" size={16} />
            {editing ? "Cancel editing" : "Request profile update"}
          </button>
        }
      />

      <div className="profile-banner">
        <div className="profile-avatar">{initials}</div>
        <div>
          <h2>{employeeName}</h2>
          <p>
            {designation} · {department} Department
          </p>
          <span className="profile-id">Employee ID: {employeeId}</span>
        </div>
        <StatusBadge>Active</StatusBadge>
      </div>

      <div className="profile-columns">
        <Panel
          title="Personal information"
          subtitle="Contact details and personal profile"
        >
          {editing ? (
            <form
              className="profile-edit"
              onSubmit={(e) => {
                e.preventDefault();
                setMessage(
                  "Your profile change request has been recorded in this demo.",
                );
                setEditing(false);
              }}
            >
              <label className="field-label">
                Email address
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>

              <label className="field-label">
                Phone number
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </label>

              <button className="btn btn-primary" type="submit">
                Submit change request
              </button>
            </form>
          ) : (
            <div className="profile-details">
              <div>
                <small>Email address</small>
                <b>{email}</b>
              </div>
              <div>
                <small>Phone number</small>
                <b>{phone}</b>
              </div>
              <div>
                <small>Work location</small>
                <b>{employee.location}</b>
              </div>
              <div>
                <small>Reporting manager</small>
                <b>{employee.manager}</b>
              </div>
            </div>
          )}

          {message && (
            <div className="inline-success">
              <Icon name="check" />
              {message}
            </div>
          )}
        </Panel>

        <Panel
          title="Employment information"
          subtitle="Official employment details"
        >
          <div className="profile-details">
            <div>
              <small>Employee ID</small>
              <b>{employeeId}</b>
            </div>
            <div>
              <small>Designation</small>
              <b>{designation}</b>
            </div>
            <div>
              <small>Department</small>
              <b>{department}</b>
            </div>
            <div>
              <small>Date of joining</small>
              <b>{employee.joiningDate}</b>
            </div>
            <div>
              <small>Shift</small>
              <b>{employee.shift}</b>
            </div>
            <div>
              <small>Work location</small>
              <b>{employee.location}</b>
            </div>
          </div>
        </Panel>
      </div>

      {/* Face registration section */}
      <Panel
        title={isVerificationMode ? "Face Verification" : "Face Registration"}
        subtitle={
          isVerificationMode
            ? "Verify your registered face before checking in"
            : "Register a face photo for future attendance verification"
        }
      >
        <div style={{ maxWidth: "600px", width: "100%" }}>
          <p>
            {isVerificationMode
              ? "Look directly at the camera. Your face must be verified before attendance can be recorded."
              : "Use your device camera to register your face. The front-facing camera is preferred on mobile phones and tablets."}
          </p>

          <div
            style={{
              width: "100%",
              background: "#111827",
              borderRadius: "12px",
              overflow: "hidden",
              marginTop: "16px",
              minHeight: "220px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              style={{
                display: cameraActive ? "block" : "none",
                width: "100%",
                maxHeight: "420px",
                objectFit: "cover",
              }}
            />

            {!cameraActive && facePhoto && (
              <img
                src={facePhoto}
                alt="Captured face"
                style={{
                  width: "100%",
                  maxHeight: "420px",
                  objectFit: "contain",
                }}
              />
            )}

            {!cameraActive && !facePhoto && (
              <div
                style={{
                  color: "#ffffff",
                  padding: "24px",
                  textAlign: "center",
                }}
              >
                <Icon name="user" size={36} />
                <p>Camera preview will appear here</p>
              </div>
            )}
          </div>

          {cameraActive && (
            <div style={{ marginTop: "12px" }}>
              {!detectorReady ? (
                <p>Initializing face detection...</p>
              ) : faceCount === 0 ? (
                <p style={{ color: "#dc2626" }}>
                  No face detected. Look directly at the camera.
                </p>
              ) : faceCount === 1 ? (
                <p style={{ color: "#16a34a" }}>
                  ✓ One face detected. You can capture your photo.
                </p>
              ) : (
                <p style={{ color: "#dc2626" }}>
                  Multiple faces detected. Only one person should be visible.
                </p>
              )}
            </div>
          )}

          {detectionError && (
            <p style={{ color: "#dc2626" }}>{detectionError}</p>
          )}

          {cameraError && (
            <p style={{ color: "#dc2626", marginTop: "12px" }}>{cameraError}</p>
          )}

          {faceMessage && (
            <div className="inline-success" style={{ marginTop: "12px" }}>
              <Icon name="check" />
              {faceMessage}
            </div>
          )}

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "10px",
              marginTop: "16px",
            }}
          >
            {!cameraActive && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={startCamera}
              >
                <Icon name="user" size={16} />
                {isVerificationMode
  ? "Start face verification"
  : facePhoto
    ? "Retake photo"
    : "Start camera"}
              </button>
            )}

            {cameraActive && (
              <>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={captureFace}
                >
                  <Icon name="user" size={16} />
                  Capture face
                </button>

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={stopCamera}
                >
                  Stop camera
                </button>
              </>
            )}
          </div>

          <p style={{ fontSize: "13px", marginTop: "16px" }}>
            Camera access requires your permission and HTTPS, or localhost
            during development. Your captured photo currently stays only in this
            browser session; it is not uploaded or securely registered.
          </p>
        </div>
      </Panel>

      <Panel
        title="My documents"
        subtitle="Documents made available to your employee account"
      >
        <div className="document-list">
          {[
            ["Employment details", "Employment record · PDF"],
            ["Employee handbook", "Company policy · PDF"],
            ["Safety guidelines", "Workplace safety · PDF"],
          ].map((d) => (
            <div className="document-row" key={d[0]}>
              <div className="document-icon">
                <Icon name="file" />
              </div>
              <div>
                <b>{d[0]}</b>
                <small>{d[1]}</small>
              </div>
              <button
                className="btn btn-table"
                onClick={() =>
                  alert(
                    "Document access will be connected to the employee document API.",
                  )
                }
              >
                View
              </button>
            </div>
          ))}
        </div>

        <div className="upload-placeholder">
          <Icon name="upload" />
          <div>
            <b>Upload an allowed document</b>
            <p>
              Document upload will be enabled after approved storage and API
              integration.
            </p>
          </div>
          <button className="btn btn-secondary" disabled>
            Upload unavailable
          </button>
        </div>
      </Panel>
    </>
  );
}

export function Notifications() {
  const [items, setItems] = useState(initialNotifications);
  const [filter, setFilter] = useState("All");

  const visible = items.filter(
    (n) => filter === "All" || n.category === filter,
  );

  return (
    <>
      <PageHeader
        title="Notifications"
        description="Stay informed about task assignments, attendance updates and announcements."
        action={
          <button
            className="btn btn-secondary"
            onClick={() =>
              setItems((old) => old.map((n) => ({ ...n, read: true })))
            }
          >
            Mark all as read
          </button>
        }
      />

      <div className="notification-summary">
        <div>
          <b>{items.filter((n) => !n.read).length}</b>
          <span>Unread notifications</span>
        </div>
        <div>
          <b>{items.length}</b>
          <span>Total notifications</span>
        </div>
      </div>

      <Panel title="Your updates" subtitle="Messages relevant to your work">
        <div className="filter-tabs notification-filters">
          {["All", "Task", "Attendance", "Announcement", "System"].map((f) => (
            <button
              key={f}
              className={filter === f ? "selected" : ""}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>

        {visible.length ? (
          <div className="notification-list">
            {visible.map((n) => (
              <div
                className={`notification-row ${n.read ? "is-read" : ""}`}
                key={n.id}
              >
                <div
                  className={`notification-symbol ${n.category.toLowerCase()}`}
                >
                  <Icon
                    name={
                      n.category === "Task"
                        ? "tasks"
                        : n.category === "Attendance"
                          ? "calendar"
                          : n.category === "Announcement"
                            ? "bell"
                            : "alert"
                    }
                  />
                </div>

                <div className="notification-body">
                  <div>
                    <b>{n.title}</b>
                    {!n.read && <span className="unread-label">NEW</span>}
                  </div>
                  <p>{n.message}</p>
                  <small>
                    {n.time} · {n.category}
                  </small>
                </div>

                <button
                  className="btn btn-table"
                  onClick={() =>
                    setItems((old) =>
                      old.map((x) =>
                        x.id === n.id ? { ...x, read: !x.read } : x,
                      ),
                    )
                  }
                >
                  {n.read ? "Mark unread" : "Mark read"}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <Empty
            title="No notifications"
            detail="There are no updates in this category."
          />
        )}
      </Panel>
    </>
  );
}

export function WorkHistory() {
  const [filter, setFilter] = useState("All");

  const rows = [
    [
      "TSK-1029",
      "Workstation 4S housekeeping",
      "WO-2026-070",
      "27 Oct 2026",
      "Completed",
      "Quality checklist passed",
    ],
    [
      "TSK-1018",
      "Daily assembly output report",
      "WO-2026-064",
      "24 Oct 2026",
      "Completed",
      "Submitted and approved",
    ],
    [
      "TSK-1007",
      "Component sorting and verification",
      "WO-2026-058",
      "21 Oct 2026",
      "Completed",
      "Good accuracy",
    ],
    [
      "TSK-0992",
      "Material count reconciliation",
      "WO-2026-051",
      "18 Oct 2026",
      "Under Review",
      "Awaiting supervisor feedback",
    ],
  ];

  const visible = rows.filter((r) => filter === "All" || r[4] === filter);

  return (
    <>
      <PageHeader
        title="Work History"
        description="Review completed assignments, previous work orders and management feedback."
      />

      <div className="stats-grid compact-stats">
        <StatCard
          label="Completed tasks"
          value="18"
          detail="This month · demo value"
          icon={<Icon name="check" />}
          tone="green"
        />

        <StatCard
          label="Under review"
          value="1"
          detail="Awaiting feedback"
          icon={<Icon name="clock" />}
          tone="amber"
        />

        <StatCard
          label="Work orders"
          value="12"
          detail="Assigned this month"
          icon={<Icon name="clipboard" />}
        />

        <StatCard
          label="Feedback received"
          value="9"
          detail="Authorised feedback"
          icon={<Icon name="user" />}
          tone="purple"
        />
      </div>

      <Panel
        title="Previous assignments"
        subtitle="Your task completion records"
      >
        <div className="toolbar">
          <div className="filter-tabs">
            {["All", "Completed", "Under Review"].map((f) => (
              <button
                key={f}
                className={filter === f ? "selected" : ""}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Task</th>
                <th>Work order</th>
                <th>Completed date</th>
                <th>Status</th>
                <th>Feedback</th>
              </tr>
            </thead>

            <tbody>
              {visible.map((r) => (
                <tr key={r[0]}>
                  <td>
                    <b>{r[1]}</b>
                    <small>{r[0]}</small>
                  </td>
                  <td>{r[2]}</td>
                  <td>{r[3]}</td>
                  <td>
                    <StatusBadge>{r[4]}</StatusBadge>
                  </td>
                  <td>{r[5]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="info-note">
        <Icon name="alert" />
        <span>
          Performance summaries and historical records are illustrative and must
          be limited to information authorised for the employee.
        </span>
      </div>
    </>
  );
}
