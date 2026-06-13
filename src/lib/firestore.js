import {
  collection,
  addDoc,
  updateDoc,
  doc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  onSnapshot,
} from "firebase/firestore";
import { db } from "./firebase";

export const DEPARTMENTS = [
  "Revenue",
  "Health",
  "Education",
  "Agriculture",
  "Public Works",
  "Adi Dravidar Welfare",
  "Social Welfare",
  "Rural Development",
  "Water Resources",
  "Electricity",
  "Police",
  "Forest",
  "Animal Husbandry",
  "Fisheries",
  "Housing",
  "Municipality / Town Panchayat",
  "Other",
];

export const BLOCKS = [
  "Headquarters",
  "Block 1 - BDO Office",
  "Block 2 - BDO Office",
  "Block 3 - BDO Office",
  "Block 4 - BDO Office",
  "Block 5 - BDO Office",
];

export const ROLES = {
  COLLECTOR: "collector",
  BDO: "bdo",
  TAHSILDAR: "tahsildar",
  LINE_DEPT: "line_department",
};

export const STATUS = {
  NEW: "New",
  IN_PROGRESS: "In Progress",
  PENDING_ACTION: "Pending Action",
  ESCALATED: "Escalated",
  RESOLVED: "Resolved",
};

export const PRIORITY = {
  URGENT: "Urgent",
  HIGH: "High",
  NORMAL: "Normal",
};

// Reports
export async function submitReport(data) {
  return addDoc(collection(db, "reports"), {
    ...data,
    status: STATUS.NEW,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    followUpCount: 0,
    comments: [],
  });
}

export async function updateReportStatus(reportId, status, comment, updatedBy) {
  const ref = doc(db, "reports", reportId);
  return updateDoc(ref, {
    status,
    updatedAt: serverTimestamp(),
    lastUpdatedBy: updatedBy,
    ...(comment && { latestComment: comment }),
  });
}

export async function addComment(reportId, comment, author) {
  const ref = doc(db, "reports", reportId);
  const snap = await getDoc(ref);
  const existing = snap.data().comments || [];
  return updateDoc(ref, {
    comments: [...existing, { text: comment, author, timestamp: new Date().toISOString() }],
    updatedAt: serverTimestamp(),
    followUpCount: existing.length + 1,
  });
}

export function subscribeToReports(callback) {
  const q = query(collection(db, "reports"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    const reports = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(reports);
  });
}

export async function getReport(reportId) {
  const snap = await getDoc(doc(db, "reports", reportId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

// Users
export async function saveUserProfile(uid, data) {
  return updateDoc(doc(db, "users", uid), data).catch(() =>
    addDoc(collection(db, "users"), { uid, ...data })
  );
}

export async function getUserProfile(uid) {
  const q = query(collection(db, "users"), where("uid", "==", uid));
  const snap = await getDocs(q);
  if (!snap.empty) return { id: snap.docs[0].id, ...snap.docs[0].data() };
  return null;
}
