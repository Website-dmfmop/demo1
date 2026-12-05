import React, { useState, useEffect } from 'react';
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import TasksTab from '../components/TasksTab';
import TeamTab from '../components/TeamTab';
import DirectoryTab from '../components/DirectoryTab';
import ProfileTab from '../components/ProfileTab';
import AttendanceTab from '../components/AttendanceTab';
import DailyTaskTab from '../components/DailyTaskTab';
import LeaveRequestTab from '../components/LeaveRequestTab';
import BlogAdminTab from '../components/BlogAdminTab';
import NotificationBell from '../components/NotificationBell';
import { exportToCSV } from '../utils/exportUtils';
import { SocketProvider } from '../context/SocketContext';

import ErrorBoundary from '../components/ErrorBoundary';

import { API_URL, authFetch } from '../config/api';

const Admin = () => {
  const [activeTab, setActiveTab] = useState(() => {
      const storedTab = sessionStorage.getItem('admin_active_tab');
      return storedTab || 'admissions';
  });
  const [highlightedTaskId, setHighlightedTaskId] = useState(null);
  const [currentExportData, setCurrentExportData] = useState([]);
  const [exportHandler, setExportHandler] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [admissions, setAdmissions] = useState([]);
  const [compExamAdmissions, setCompExamAdmissions] = useState([]);
  const [donations, setDonations] = useState([]);
  const [courses, setCourses] = useState([]);
  const [diplomaCourses, setDiplomaCourses] = useState([]);
  const [competitiveExams, setCompetitiveExams] = useState([]);
  const [mediaItems, setMediaItems] = useState([]);
  const [videos, setVideos] = useState([]);
  const [publications, setPublications] = useState([]);
  const [press, setPress] = useState([]);
  const [liveSessions, setLiveSessions] = useState([]);
  const [joinees, setJoinees] = useState([]);
  const [dmfMembers, setDmfMembers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [jobApplications, setJobApplications] = useState([]);
  const [partnerRequests, setPartnerRequests] = useState([]);
  const [slotBookings, setSlotBookings] = useState([]);
  const [projects, setProjects] = useState([]);
  const [csrPartners, setCsrPartners] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionMenuOpenId, setActionMenuOpenId] = useState(null);
  const [selectedPartnerDetails, setSelectedPartnerDetails] = useState(null);
  const [selectedCsrPartnerDetails, setSelectedCsrPartnerDetails] = useState(null);
  
  const [itemToDelete, setItemToDelete] = useState(null);
  
  // Analytics & Media SubTabs
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [selectedAdmissionDetails, setSelectedAdmissionDetails] = useState(null);
  const [mediaSubTab, setMediaSubTab] = useState('photos'); // photos, videos, publications, press

  const [editingId, setEditingId] = useState(null);
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  
  const [loginStep, setLoginStep] = useState('credentials');
  const [otp, setOtp] = useState('');
  const [tempToken, setTempToken] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  
  const [isAuthenticated, setIsAuthenticated] = useState(sessionStorage.getItem('adminToken') ? true : false);
  const [currentUser, setCurrentUser] = useState(() => {
      const stored = sessionStorage.getItem('adminUser');
      return stored ? JSON.parse(stored) : null;
  });
  const [permissions, setPermissions] = useState([]);
  const [isSuperDelegate, setIsSuperDelegate] = useState(false);

  useEffect(() => {
    if (isAuthenticated && currentUser) {
      const fetchPerms = async () => {
        try {
          const res = await authFetch(`${API_URL}/api/permissions`);
          if (res.ok) {
            const data = await res.json();
            setPermissions(data);
            if (currentUser.role === 'SUPER_ADMIN') {
              setIsSuperDelegate(true);
            } else {
              const perm = data.find(p => p.role === currentUser.role);
              setIsSuperDelegate(perm ? perm.canViewAllTasks : false);
            }
          }
        } catch (err) { }
      };
      fetchPerms();
    }
  }, [isAuthenticated, currentUser]);

  useEffect(() => {
    if (isAuthenticated && currentUser && currentUser.role === 'BRANCH_OFFICE') {
        window.location.href = '/letter-record';
    }
  }, [isAuthenticated, currentUser]);

  useEffect(() => {
      let timer;
      if (resendCooldown > 0) {
          timer = setTimeout(() => setResendCooldown(c => c - 1), 1000);
      }
      return () => clearTimeout(timer);
  }, [resendCooldown]);

  // Forms State
  const [courseForm, setCourseForm] = useState({ courseName: '', description: '', category: 'General', brochure: null });
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [diplomaCourseForm, setDiplomaCourseForm] = useState({ courseName: '', description: '', category: 'General' });
  const [showDiplomaCourseForm, setShowDiplomaCourseForm] = useState(false);
  const [competitiveExamForm, setCompetitiveExamForm] = useState({ examName: '', overview: '', eligibility: '', level: 'State Level', category: 'General', pattern: [{stage: '', desc: ''}], brochure: null });
  const [showCompetitiveExamForm, setShowCompetitiveExamForm] = useState(false);
  
  const [showMediaForm, setShowMediaForm] = useState(false);
  const [mediaForm, setMediaForm] = useState({ title: '', category: 'Events', isCustomCategory: false, customCategory: '', date: '', file: null });

  const [showVideoForm, setShowVideoForm] = useState(false);
  const [videoForm, setVideoForm] = useState({ title: '', desc: '', duration: '', link: '', file: null });

  const [showPubForm, setShowPubForm] = useState(false);
  const [pubForm, setPubForm] = useState({ title: '', soon: false, imgFile: null, pdfFile: null });

  const [showPressForm, setShowPressForm] = useState(false);
  const [pressForm, setPressForm] = useState({ outlet: '', headline: '', date: '', tag: 'ICOE', color: 'border-primary', url: '', isCustomTag: false, customTag: '' });
  const [showLiveSessionForm, setShowLiveSessionForm] = useState(false);
  const [liveSessionForm, setLiveSessionForm] = useState({ title: '', meetingLink: '', speaker: '', description: '', collaboration: '', date: '', time: '', cost: 0 });
  
  const [showJobForm, setShowJobForm] = useState(false);
  const [jobForm, setJobForm] = useState({ jobRole: '', companyName: '', country: '', openings: 1, description: '', jobLink: '' });

  useEffect(() => {
    setActionMenuOpenId(null);
    setShowAnalytics(false);
    setIsMobileMenuOpen(false);
    setExportHandler(null); // Reset on tab change
    sessionStorage.setItem('admin_active_tab', activeTab);
    fetchData();
  }, [activeTab]);

  const handleApiResponse = async (res, entityName) => {
    if (res.status === 401) {
      throw new Error('Your session has expired or is unauthorized. Please log out and log in again.');
    }
    if (!res.ok) {
      throw new Error(`Unable to load ${entityName}. Please try again.`);
    }
    return res.json();
  };

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (activeTab === 'admissions' || activeTab === 'live_session_admissions') {
        const res = await authFetch(`${API_URL}/api/admissions`);
        const data = await handleApiResponse(res, 'admissions');
        setAdmissions(data);
        setCurrentExportData(
            activeTab === 'live_session_admissions'
                ? data.filter(adm => adm.courseCategory === 'Live Session')
                : data.filter(adm => adm.courseCategory !== 'Live Session')
        );
      } else if (activeTab === 'competitive_exam_admissions') {
        const res = await authFetch(`${API_URL}/api/competitive-exam-admissions`);
        const data = await handleApiResponse(res, 'competitive exam admissions');
        setCompExamAdmissions(data);
        setCurrentExportData(data);
      } else if (activeTab === 'donations') {
        const res = await authFetch(`${API_URL}/api/donations`);
        const data = await handleApiResponse(res, 'donations');
        setDonations(data);
        setCurrentExportData(data);
      } else if (activeTab === 'courses') {
        const res = await authFetch(`${API_URL}/api/courses`);
        const data = await handleApiResponse(res, 'courses');
        setCourses(data);
        setCurrentExportData(data);
      } else if (activeTab === 'diploma_courses') {
        const res = await authFetch(`${API_URL}/api/diploma-courses`);
        const data = await handleApiResponse(res, 'diploma courses');
        setDiplomaCourses(data);
        setCurrentExportData(data);
      } else if (activeTab === 'competitive_exams') {
        const res = await authFetch(`${API_URL}/api/competitive-exams`);
        const data = await handleApiResponse(res, 'competitive exams');
        setCompetitiveExams(data);
        setCurrentExportData(data);
      } else if (activeTab === 'media') {
        const [resMedia, resVid, resPub, resPress] = await Promise.all([
          authFetch(`${API_URL}/api/media`),
          authFetch(`${API_URL}/api/videos`),
          authFetch(`${API_URL}/api/publications`),
          authFetch(`${API_URL}/api/press`)
        ]);
        const [mediaData, vidData, pubData, pressData] = await Promise.all([
          handleApiResponse(resMedia, 'media items'),
          handleApiResponse(resVid, 'videos'),
          handleApiResponse(resPub, 'publications'),
          handleApiResponse(resPress, 'press items')
        ]);
        setMediaItems(mediaData);
        setVideos(vidData);
        setPublications(pubData);
        setPress(pressData);
      } else if (activeTab === 'live_sessions') {
        const res = await authFetch(`${API_URL}/api/live-sessions`);
        const data = await handleApiResponse(res, 'live sessions');
        setLiveSessions(data);
        setCurrentExportData(data);
      } else if (activeTab === 'joinees') {
        const res = await authFetch(`${API_URL}/api/joinees`);
        const data = await handleApiResponse(res, 'joinees');
        setJoinees(data);
        setCurrentExportData(data);
      } else if (activeTab === 'dmf_members') {
        const res = await authFetch(`${API_URL}/api/dmf-members`);
        const data = await handleApiResponse(res, 'dmf members');
        setDmfMembers(data);
        setCurrentExportData(data);
      } else if (activeTab === 'jobs') {
        const res = await authFetch(`${API_URL}/api/jobs`);
        const data = await handleApiResponse(res, 'jobs');
        setJobs(data);
        setCurrentExportData(data);
      } else if (activeTab === 'job-applications') {
        const res = await authFetch(`${API_URL}/api/job-applications`);
        const data = await handleApiResponse(res, 'job applications');
        setJobApplications(data);
        setCurrentExportData(data);
      } else if (activeTab === 'csr_partners') {
        const res = await authFetch(`${API_URL}/api/csr-partners`);
        const data = await handleApiResponse(res, 'CSR partners');
        setCsrPartners(data);
        setCurrentExportData(data);
      } else if (activeTab === 'partner-requests') {
        const res = await authFetch(`${API_URL}/api/partner-requests`);
        const data = await handleApiResponse(res, 'partner requests');
        setPartnerRequests(data);
        setCurrentExportData(data);
      } else if (activeTab === 'slot-bookings') {
        const res = await authFetch(`${API_URL}/api/slot-bookings`);
        const data = await handleApiResponse(res, 'slot bookings');
        setSlotBookings(data);
        setCurrentExportData(data);
      } else if (activeTab === 'projects') {
        const res = await authFetch(`${API_URL}/api/projects`);
        const data = await handleApiResponse(res, 'projects');
        setProjects(data);
        setCurrentExportData(data);
      }
    } catch (err) {
      setError(err.message || 'Unable to load admin data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (exportHandler) {
      exportHandler();
      return;
    }
    
    const filename = `${activeTab}_export.csv`;
    let dataToExport = currentExportData;

    if (!dataToExport || dataToExport.length === 0) {
      return alert("No data available to export.");
    }

    exportToCSV(dataToExport, filename);
  };

  const updateSlotBookingStatus = async (id, newStatus) => {
    setActionMenuOpenId(null);
    try {
      const res = await authFetch(`${API_URL}/api/slot-bookings/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) fetchData();
      else alert('Failed to update slot booking status');
    } catch (err) {
      alert('Error updating slot booking status');
    }
  };

  const handleUpdateStatus = async (id, status, type) => {
    try {
      const endpoint = type === 'csr_partner' ? 'csr-partners' : 'partner-requests';
      const res = await authFetch(`${API_URL}/api/${endpoint}/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) fetchData();
      else alert('Failed to update status');
    } catch (err) {
      alert('Error updating status');
    }
  };

  const updateAdmissionStatus = async (id, newStatus) => {
    setActionMenuOpenId(null);
    try {
      const res = await authFetch(`${API_URL}/api/admissions/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) fetchData();
      else alert('Failed to update status');
    } catch (err) {
      alert('Error updating status');
    }
  };

  const updateCompExamAdmissionStatus = async (id, newStatus) => {
    setActionMenuOpenId(null);
    try {
      const res = await authFetch(`${API_URL}/api/competitive-exam-admissions/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) fetchData();
      else alert('Failed to update status');
    } catch (err) {
      alert('Error updating status');
    }
  };

  const updateDmfMemberStatus = async (id, newStatus) => {
    setActionMenuOpenId(null);
    try {
      const res = await authFetch(`${API_URL}/api/dmf-members/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) fetchData();
      else alert('Failed to update status');
    } catch (err) {
      alert('Error updating status');
    }
  };

  const updateJoineeStatus = async (id, newStatus) => {
    setActionMenuOpenId(null);
    try {
      const res = await authFetch(`${API_URL}/api/joinees/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) fetchData();
      else alert('Failed to update status');
    } catch (err) {
      alert('Error updating status');
    }
  };

  const updateJobApplicationStatus = async (id, newStatus) => {
    setActionMenuOpenId(null);
    try {
      const res = await authFetch(`${API_URL}/api/job-applications/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) fetchData();
      else alert('Failed to update status');
    } catch (err) {
      alert('Error updating status');
    }
  };

  const updatePartnerRequestStatus = async (id, newStatus) => {
    setActionMenuOpenId(null);
    try {
      const res = await authFetch(`${API_URL}/api/partner-requests/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) fetchData();
      else alert('Failed to update status');
    } catch (err) {
      alert('Error updating status');
    }
  };

  const updateProjectStatus = async (id, newStatus) => {
    setActionMenuOpenId(null);
    try {
      const res = await authFetch(`${API_URL}/api/projects/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) fetchData();
      else alert('Failed to update status');
    } catch (err) {
      alert('Error updating status');
    }
  };

  const deleteRecord = (type, id) => {
    setActionMenuOpenId(null);
    setItemToDelete({ type, id });
  };

  const confirmDeleteAction = async () => {
    if (!itemToDelete) return;
    const { type, id } = itemToDelete;
    try {
      let endpoint = `${API_URL}/api/${type}s/${id}`;
      if (type === 'media') endpoint = `${API_URL}/api/media/${id}`;
      if (type === 'press') endpoint = `${API_URL}/api/press/${id}`;
      if (type === 'dmf-member') endpoint = `${API_URL}/api/dmf-members/${id}`;
      if (type === 'job-application') endpoint = `${API_URL}/api/job-applications/${id}`;
      if (type === 'partner-request') endpoint = `${API_URL}/api/partner-requests/${id}`;
      if (type === 'slot-booking') endpoint = `${API_URL}/api/slot-bookings/${id}`;
      if (type === 'competitive-exam') endpoint = `${API_URL}/api/competitive-exams/${id}`;
      if (type === 'competitive-exam-admission') endpoint = `${API_URL}/api/competitive-exam-admissions/${id}`;
      if (type === 'project') endpoint = `${API_URL}/api/projects/${id}`;

      const res = await authFetch(endpoint, { method: 'DELETE' });
      if (res.ok) {
          fetchData();
          setItemToDelete(null);
      } else {
          const errText = await res.text();
          alert(`Failed to delete. Server responded: ${res.status} ${errText}`);
      }
    } catch (err) {
      alert(`Error deleting: ${err.message}`);
    }
  };

  const createCourse = async (e) => {
      e.preventDefault();
      const formData = new FormData();
      formData.append('courseName', courseForm.courseName);
      formData.append('description', courseForm.description);
      formData.append('category', courseForm.category);
      if (courseForm.brochure) formData.append('brochure', courseForm.brochure);

      try {
          const url = editingId ? `${API_URL}/api/courses/${editingId}` : `${API_URL}/api/courses`;
          const method = editingId ? 'PUT' : 'POST';
          const res = await authFetch(url, {
              method,
              body: formData
          });
          if (res.ok) {
              setCourseForm({ courseName: '', description: '', category: 'General', brochure: null });
              setShowCourseForm(false);
              setEditingId(null);
              fetchData();
          } else {
              alert('Failed to save course');
          }
      } catch (err) {
          alert('Error saving course');
      }
  };

  const createDiplomaCourse = async (e) => {
      e.preventDefault();
      try {
          const url = editingId ? `${API_URL}/api/diploma-courses/${editingId}` : `${API_URL}/api/diploma-courses`;
          const method = editingId ? 'PUT' : 'POST';
          const res = await authFetch(url, {
              method,
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(diplomaCourseForm)
          });
          if (res.ok) {
              setDiplomaCourseForm({ courseName: '', description: '', category: 'General' });
              setShowDiplomaCourseForm(false);
              setEditingId(null);
              fetchData();
          } else {
              alert('Failed to save diploma course');
          }
      } catch (err) {
          alert('Error saving diploma course');
      }
  };

  const createCompetitiveExam = async (e) => {
      e.preventDefault();
      const formData = new FormData();
      formData.append('examName', competitiveExamForm.examName);
      formData.append('overview', competitiveExamForm.overview);
      formData.append('eligibility', competitiveExamForm.eligibility);
      formData.append('level', competitiveExamForm.level);
      formData.append('category', competitiveExamForm.category);
      formData.append('pattern', JSON.stringify(competitiveExamForm.pattern));
      if (competitiveExamForm.brochure) formData.append('brochure', competitiveExamForm.brochure);

      try {
          const url = editingId ? `${API_URL}/api/competitive-exams/${editingId}` : `${API_URL}/api/competitive-exams`;
          const method = editingId ? 'PUT' : 'POST';
          const res = await authFetch(url, {
              method,
              body: formData
          });
          if (res.ok) {
              setCompetitiveExamForm({ examName: '', overview: '', eligibility: '', level: 'State Level', category: 'General', pattern: [{stage: '', desc: ''}], brochure: null });
              setShowCompetitiveExamForm(false);
              setEditingId(null);
              fetchData();
          } else {
              alert('Failed to save competitive exam');
          }
      } catch (err) {
          alert('Error saving competitive exam');
      }
  };

  const handleLogin = async (e) => {
      if (e) e.preventDefault();
      try {
          const res = await fetch(`${API_URL}/api/login`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ loginId, password })
          });
          const data = await res.json();
          if (res.ok) {
              if (data.step === 'otp_required') {
                  setTempToken(data.tempToken);
                  setMaskedEmail(data.email);
                  setLoginStep('otp');
                  setResendCooldown(60);
              }
          } else {
              alert(data.error || 'Invalid credentials');
          }
      } catch (err) {
          alert('Login failed');
      }
  };

  const handleVerifyOTP = async (e) => {
      e.preventDefault();
      try {
          const res = await fetch(`${API_URL}/api/login/verify-otp`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ tempToken, otp })
          });
          const data = await res.json();
          if (res.ok) {
              sessionStorage.setItem('adminToken', data.token);
              sessionStorage.setItem('adminUser', JSON.stringify(data.user));
              setCurrentUser(data.user);
              
              const isSuperAdminOrDirector = (data.user.role === 'SUPER_ADMIN' || data.user.role === 'DIRECTOR');
              if (!isSuperAdminOrDirector) {
                  window.location.href = '/workspace';
                  return;
              }
              const defaultTab = 'admissions';
              setActiveTab(defaultTab);
              sessionStorage.setItem('admin_active_tab', defaultTab);
              
              setIsAuthenticated(true);
              setLoginStep('credentials');
              setOtp('');
          } else {
              alert(data.error || 'Invalid OTP');
              if (data.error && data.error.includes('expired')) {
                  setLoginStep('credentials');
              }
          }
      } catch (err) {
          alert('Verification failed');
      }
  };

  const handleLogout = () => {
      setIsAuthenticated(false);
      sessionStorage.removeItem('adminToken');
      sessionStorage.removeItem('adminUser');
      sessionStorage.removeItem('admin_active_tab');
      setCurrentUser(null);
      setPassword('');
      setLoginId('');
      setLoginStep('credentials');
      setOtp('');
  };

  const createMedia = async (e) => {
      e.preventDefault();
      const formData = new FormData();
      formData.append('title', mediaForm.title);
      formData.append('date', mediaForm.date);
      formData.append('category', mediaForm.isCustomCategory ? mediaForm.customCategory : mediaForm.category);
      if (mediaForm.file) formData.append('file', mediaForm.file);

      try {
          const url = editingId ? `${API_URL}/api/media/${editingId}` : `${API_URL}/api/media`;
          const res = await authFetch(url, {
              method: editingId ? 'PUT' : 'POST',
              body: formData
          });
          if (res.ok) {
              setMediaForm({ title: '', category: 'Events', isCustomCategory: false, customCategory: '', date: '', file: null });
              setShowMediaForm(false);
              setEditingId(null);
              fetchData();
          } else {
              alert('Failed to save media item');
          }
      } catch (err) {
          alert('Error saving media');
      }
  };

  const createVideo = async (e) => {
      e.preventDefault();
      const formData = new FormData();
      formData.append('title', videoForm.title);
      formData.append('desc', videoForm.desc);
      formData.append('duration', videoForm.duration);
      formData.append('link', videoForm.link);
      if (videoForm.file) formData.append('thumb', videoForm.file);

      try {
          const url = editingId ? `${API_URL}/api/videos/${editingId}` : `${API_URL}/api/videos`;
          const res = await authFetch(url, { method: editingId ? 'PUT' : 'POST', body: formData });
          if (res.ok) {
              setVideoForm({ title: '', desc: '', duration: '', link: '', file: null });
              setShowVideoForm(false);
              setEditingId(null);
              fetchData();
          }
      } catch (err) { alert('Error saving video'); }
  };

  const createPub = async (e) => {
      e.preventDefault();
      const formData = new FormData();
      formData.append('title', pubForm.title);
      formData.append('soon', pubForm.soon);
      if (pubForm.imgFile) formData.append('img', pubForm.imgFile);
      if (pubForm.pdfFile) formData.append('pdf', pubForm.pdfFile);

      try {
          const url = editingId ? `${API_URL}/api/publications/${editingId}` : `${API_URL}/api/publications`;
          const res = await authFetch(url, { method: editingId ? 'PUT' : 'POST', body: formData });
          if (res.ok) {
              setPubForm({ title: '', soon: false, imgFile: null, pdfFile: null });
              setShowPubForm(false);
              setEditingId(null);
              fetchData();
          }
      } catch (err) { alert('Error saving publication'); }
  };

  const createPress = async (e) => {
      e.preventDefault();
      const data = { ...pressForm };
      data.tag = pressForm.isCustomTag ? pressForm.customTag : pressForm.tag;

      try {
          const url = editingId ? `${API_URL}/api/press/${editingId}` : `${API_URL}/api/press`;
          const res = await authFetch(url, {
              method: editingId ? 'PUT' : 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(data)
          });
          if (res.ok) {
              setPressForm({ outlet: '', headline: '', date: '', tag: 'ICOE', color: 'border-primary', url: '', isCustomTag: false, customTag: '' });
              setShowPressForm(false);
              setEditingId(null);
              fetchData();
          }
      } catch (err) { alert('Error saving press'); }
  };

  const createLiveSession = async (e) => {
      e.preventDefault();
      try {
          const url = editingId ? `${API_URL}/api/live-sessions/${editingId}` : `${API_URL}/api/live-sessions`;
          const res = await authFetch(url, {
              method: editingId ? 'PUT' : 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(liveSessionForm)
          });
          if (res.ok) {
              setLiveSessionForm({ title: '', meetingLink: '', speaker: '', description: '', collaboration: '', date: '', time: '', cost: 0 });
              setShowLiveSessionForm(false);
              setEditingId(null);
              fetchData();
          } else {
              alert('Failed to save live session');
          }
      } catch (err) { alert('Error saving live session'); }
  };

  const createJob = async (e) => {
      e.preventDefault();
      try {
          const url = editingId ? `${API_URL}/api/jobs/${editingId}` : `${API_URL}/api/jobs`;
          const res = await authFetch(url, {
              method: editingId ? 'PUT' : 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(jobForm)
          });
          if (res.ok) {
              setJobForm({ jobRole: '', companyName: '', country: '', openings: 1, description: '', jobLink: '' });
              setShowJobForm(false);
              setEditingId(null);
              fetchData();
          } else {
              alert('Failed to save job posting');
          }
      } catch (err) { alert('Error saving job posting'); }
  };

  const openEditForm = (type, item) => {
      setEditingId(item._id);
      if (type === 'course') {
          setCourseForm({ courseName: item.courseName, description: item.description, category: item.category || 'General', brochure: null });
          setShowCourseForm(true);
      } else if (type === 'diploma-course') {
          setDiplomaCourseForm({ courseName: item.courseName, description: item.description, category: item.category || 'General' });
          setShowDiplomaCourseForm(true);
      } else if (type === 'competitive-exam') {
          setCompetitiveExamForm({ examName: item.examName, overview: item.overview || '', eligibility: item.eligibility || '', level: item.level || 'State Level', category: item.category || 'General', pattern: item.pattern || [{stage: '', desc: ''}], brochure: null });
          setShowCompetitiveExamForm(true);
      } else if (type === 'media') {
          setMediaForm({ title: item.title, category: item.category, isCustomCategory: false, customCategory: '', date: item.date || '', file: null });
          setShowMediaForm(true);
      } else if (type === 'video') {
          setVideoForm({ title: item.title, desc: item.desc, duration: item.duration || '', link: item.link, file: null });
          setShowVideoForm(true);
      } else if (type === 'pub') {
          setPubForm({ title: item.title, soon: item.soon || false, imgFile: null, pdfFile: null });
          setShowPubForm(true);
      } else if (type === 'press') {
          setPressForm({ outlet: item.outlet, headline: item.headline, date: item.date || '', tag: item.tag, color: item.color || 'border-primary', url: item.url || '', isCustomTag: false, customTag: '' });
          setShowPressForm(true);
      } else if (type === 'live-session') {
          setLiveSessionForm({ title: item.title, meetingLink: item.meetingLink, speaker: item.speaker || '', description: item.description || '', collaboration: item.collaboration || '', date: item.date || '', time: item.time || '', cost: item.cost || 0 });
          setShowLiveSessionForm(true);
      } else if (type === 'job') {
          setJobForm({ jobRole: item.jobRole, companyName: item.companyName, country: item.country, openings: item.openings || 1, description: item.description || '', jobLink: item.jobLink || '' });
          setShowJobForm(true);
      }
  };

  // Helper counters & sorted arrays
  const sortedAllAdmissions = [...admissions].sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  const regularAdmissions = sortedAllAdmissions.filter(adm => adm.courseCategory !== 'Live Session');
  const liveSessionAdmissions = sortedAllAdmissions.filter(adm => adm.courseCategory === 'Live Session');
  
  const sortedAdmissions = regularAdmissions;
  const sortedDonations = [...donations].sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  const totalDonationsAmount = donations.reduce((sum, don) => sum + (don.amount || 0), 0);
  const recentAdmissionsCount = regularAdmissions.filter(a => new Date() - new Date(a.createdAt) < 7 * 24 * 60 * 60 * 1000).length;
  const pendingAdmissionsCount = regularAdmissions.filter(a => !a.status || a.status === 'Pending' || a.status === 'Under Review').length;

  // Chart Data preparation
  const PIE_COLORS = ['#FE9832', '#00C49F', '#FFBB28', '#FF8042'];
  const admissionStatusData = [
    { name: 'Pending', value: regularAdmissions.filter(a => !a.status || a.status === 'Pending').length },
    { name: 'Approved', value: regularAdmissions.filter(a => a.status === 'Approved').length },
    { name: 'Under Review', value: regularAdmissions.filter(a => a.status === 'Under Review').length },
    { name: 'Rejected', value: regularAdmissions.filter(a => a.status === 'Rejected').length },
  ].filter(d => d.value > 0);

  // Simple aggregation for chart (group by date)
  const admissionsByDateMap = {};
  regularAdmissions.forEach(a => {
      const dString = new Date(a.createdAt).toLocaleDateString();
      admissionsByDateMap[dString] = (admissionsByDateMap[dString] || 0) + 1;
  });
  const admissionTrendData = Object.keys(admissionsByDateMap).map(k => ({ date: k, count: admissionsByDateMap[k] })).reverse();


  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-10 space-y-8 animate-in fade-in zoom-in duration-500">
          <div className="text-center space-y-2">
            <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-4xl">lock</span>
            </div>
            <h1 className="text-3xl font-headline font-bold text-gray-800">Admin Login</h1>
            <p className="text-gray-500 font-medium font-body">Please enter credentials to continue</p>
          </div>
          {loginStep === 'credentials' ? (
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Login ID</label>
                <input 
                  type="text" 
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  autoFocus
                  className="w-full px-6 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all font-bold tracking-widest"
                  placeholder="admin"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Password</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-6 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all font-bold tracking-widest"
                  placeholder="••••••••"
                />
              </div>
              <button type="submit" className="w-full py-4 bg-primary text-white font-headline font-bold rounded-2xl shadow-lg shadow-primary/30 hover:scale-[1.02] active:scale-[0.98] transition-all">
                Continue
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOTP} className="space-y-6 animate-in fade-in">
              <div className="text-center text-sm text-gray-500 mb-4">
                Code sent to <span className="font-bold text-gray-700">{maskedEmail}</span>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">6-Digit Code</label>
                <input 
                  type="text" 
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  maxLength={6}
                  autoFocus
                  className="w-full px-6 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all font-bold tracking-[0.5em] text-center text-xl"
                  placeholder="000000"
                />
              </div>
              <div className="flex flex-col gap-3">
                <button type="submit" className="w-full py-4 bg-primary text-white font-headline font-bold rounded-2xl shadow-lg shadow-primary/30 hover:scale-[1.02] active:scale-[0.98] transition-all">
                  Verify & Unlock
                </button>
                <div className="flex items-center justify-between px-2">
                  <button 
                    type="button" 
                    onClick={() => setLoginStep('credentials')} 
                    className="text-xs font-bold text-gray-500 hover:text-primary transition-colors"
                  >
                    Back
                  </button>
                  <button 
                    type="button"
                    onClick={handleLogin}
                    disabled={resendCooldown > 0}
                    className={`text-xs font-bold transition-colors ${resendCooldown > 0 ? 'text-gray-400' : 'text-primary hover:text-primary-hover'}`}
                  >
                    {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Code'}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  const canExportCurrentView = ['admissions', 'live_session_admissions', 'competitive_exam_admissions', 'donations', 'courses', 'diploma_courses', 'competitive_exams', 'live_sessions', 'joinees', 'dmf_members', 'jobs', 'job-applications', 'partner-requests', 'slot-bookings', 'projects', 'tasks', 'attendance', 'daily_tasks', 'leave_requests', 'team'].includes(activeTab);

  const navigateToTask = (taskId) => {
      setActiveTab('tasks');
      setHighlightedTaskId(taskId);
  };

  return (
    <ErrorBoundary>
    <SocketProvider>
    <div className="flex h-screen font-body text-slate-800" style={{ background: 'linear-gradient(135deg, rgba(255, 153, 51, 0.20) 0%, rgba(255, 255, 255, 1) 50%, rgba(18, 136, 7, 0.20) 100%)' }} onClick={() => setActionMenuOpenId(null)}>
      
      {/* SIDEBAR OVERLAY FOR MOBILE */}
      {isMobileMenuOpen && (
        <div 
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 md:hidden animate-in fade-in duration-200"
            onClick={() => setIsMobileMenuOpen(false)}
        ></div>
      )}
      
      {/* SIDEBAR */}
      <aside className={`fixed inset-y-0 left-0 w-64 bg-primary text-white flex flex-col shadow-2xl z-50 transform transition-transform duration-300 md:relative md:translate-x-0 shrink-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`} onClick={e => e.stopPropagation()}>
        <div className="h-20 flex items-center justify-center border-b border-white/10 px-6">
            <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-3xl">dashboard_customize</span>
                <span className="font-headline font-extrabold text-xl tracking-wide uppercase">Admin Portal</span>
            </div>
        </div>
        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-2 mt-2">
            {/* Workspace tabs migrated to /workspace */}

            {(['SUPER_ADMIN', 'DIRECTOR'].includes(currentUser?.role) || isSuperDelegate) && (
                <>
                    <p className="px-2 text-[10px] font-bold text-white/50 uppercase tracking-[0.2em] mb-4 mt-8">Dashboards</p>
                    <button
                        onClick={() => setActiveTab('admissions')}
                        className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all font-semibold text-sm ${
                        activeTab === 'admissions' ? 'bg-white text-primary shadow-lg scale-[1.02]' : 'text-white/80 hover:bg-white/10 hover:text-white'
                        }`}
                    >
                        <span className="material-symbols-outlined text-[20px]">school</span> Admissions
                    </button>
                    <button
                        onClick={() => setActiveTab('live_session_admissions')}
                        className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all font-semibold text-sm ${
                        activeTab === 'live_session_admissions' ? 'bg-white text-primary shadow-lg scale-[1.02]' : 'text-white/80 hover:bg-white/10 hover:text-white'
                        }`}
                    >
                        <span className="material-symbols-outlined text-[20px]">podcasts</span> Live Session Data
                    </button>
                    <button
                        onClick={() => setActiveTab('competitive_exam_admissions')}
                        className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all font-semibold text-sm ${
                        activeTab === 'competitive_exam_admissions' ? 'bg-white text-primary shadow-lg scale-[1.02]' : 'text-white/80 hover:bg-white/10 hover:text-white'
                        }`}
                    >
                        <span className="material-symbols-outlined text-[20px]">how_to_reg</span> Comp. Exam Admissions
                    </button>
                </>
            )}

            {(['SUPER_ADMIN', 'DIRECTOR'].includes(currentUser?.role) || isSuperDelegate) && (
                <>
                    <button
                        onClick={() => setActiveTab('donations')}
                        className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all font-semibold text-sm ${
                        activeTab === 'donations' ? 'bg-white text-primary shadow-lg scale-[1.02]' : 'text-white/80 hover:bg-white/10 hover:text-white'
                        }`}
                    >
                        <span className="material-symbols-outlined text-[20px]">volunteer_activism</span> Donations
                    </button>

                    <button
                        onClick={() => setActiveTab('joinees')}
                        className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all font-semibold text-sm ${
                        activeTab === 'joinees' ? 'bg-white text-primary shadow-lg scale-[1.02]' : 'text-white/80 hover:bg-white/10 hover:text-white'
                        }`}
                    >
                        <span className="material-symbols-outlined text-[20px]">group_add</span> Join Requests
                    </button>

                    <button
                        onClick={() => setActiveTab('dmf_members')}
                        className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all font-semibold text-sm ${
                        activeTab === 'dmf_members' ? 'bg-white text-primary shadow-lg scale-[1.02]' : 'text-white/80 hover:bg-white/10 hover:text-white'
                        }`}
                    >
                        <span className="material-symbols-outlined text-[20px]">card_membership</span> DMF Members
                    </button>

                    <button
                        onClick={() => setActiveTab('job-applications')}
                        className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all font-semibold text-sm ${
                        activeTab === 'job-applications' ? 'bg-white text-primary shadow-lg scale-[1.02]' : 'text-white/80 hover:bg-white/10 hover:text-white'
                        }`}
                    >
                        <span className="material-symbols-outlined text-[20px]">assignment_ind</span> Job Applications
                    </button>

                    <button
                        onClick={() => setActiveTab('partner-requests')}
                        className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all font-semibold text-sm ${
                        activeTab === 'partner-requests' ? 'bg-white text-primary shadow-lg scale-[1.02]' : 'text-white/80 hover:bg-white/10 hover:text-white'
                        }`}
                    >
                        <span className="material-symbols-outlined text-[20px]">handshake</span> Partner Requests
                    </button>
                    <button
                        onClick={() => setActiveTab('slot-bookings')}
                        className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all font-semibold text-sm ${
                        activeTab === 'slot-bookings' ? 'bg-white text-primary shadow-lg scale-[1.02]' : 'text-white/80 hover:bg-white/10 hover:text-white'
                        }`}
                    >
                        <span className="material-symbols-outlined text-[20px]">event_available</span> Slot Bookings
                    </button>

                    <button
                        onClick={() => setActiveTab('projects')}
                        className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all font-semibold text-sm ${
                        activeTab === 'projects' ? 'bg-white text-primary shadow-lg scale-[1.02]' : 'text-white/80 hover:bg-white/10 hover:text-white'
                        }`}
                    >
                        <span className="material-symbols-outlined text-[20px]">architecture</span> Project Pitches
                    </button>

                    <p className="px-2 text-[10px] font-bold text-white/50 uppercase tracking-[0.2em] mb-4 mt-8">Manage System</p>
                    <button
                        onClick={() => setActiveTab('courses')}
                        className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all font-semibold text-sm ${
                        activeTab === 'courses' ? 'bg-white text-primary shadow-lg scale-[1.02]' : 'text-white/80 hover:bg-white/10 hover:text-white'
                        }`}
                    >
                        <span className="material-symbols-outlined text-[20px]">menu_book</span> Certificate Courses
                    </button>
                    <button
                        onClick={() => setActiveTab('diploma_courses')}
                        className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all font-semibold text-sm ${
                        activeTab === 'diploma_courses' ? 'bg-white text-primary shadow-lg scale-[1.02]' : 'text-white/80 hover:bg-white/10 hover:text-white'
                        }`}
                    >
                        <span className="material-symbols-outlined text-[20px]">workspace_premium</span> Diploma/Degree Courses
                    </button>
                    <button
                        onClick={() => setActiveTab('competitive_exams')}
                        className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all font-semibold text-sm ${
                        activeTab === 'competitive_exams' ? 'bg-white text-primary shadow-lg scale-[1.02]' : 'text-white/80 hover:bg-white/10 hover:text-white'
                        }`}
                    >
                        <span className="material-symbols-outlined text-[20px]">assignment</span> Competitive Exams
                    </button>
                    <button
                        onClick={() => setActiveTab('media')}
                        className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all font-semibold text-sm ${
                        activeTab === 'media' ? 'bg-white text-primary shadow-lg scale-[1.02]' : 'text-white/80 hover:bg-white/10 hover:text-white'
                        }`}
                    >
                        <span className="material-symbols-outlined text-[20px]">perm_media</span> Media Gallery
                    </button>
                    <button
                        onClick={() => setActiveTab('blog')}
                        className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all font-semibold text-sm ${
                        activeTab === 'blog' ? 'bg-white text-primary shadow-lg scale-[1.02]' : 'text-white/80 hover:bg-white/10 hover:text-white'
                        }`}
                    >
                        <span className="material-symbols-outlined text-[20px]">article</span> Blog Management
                    </button>
                    <button
                        onClick={() => setActiveTab('live_sessions')}
                        className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all font-semibold text-sm ${
                        activeTab === 'live_sessions' ? 'bg-white text-primary shadow-lg scale-[1.02]' : 'text-white/80 hover:bg-white/10 hover:text-white'
                        }`}
                    >
                        <span className="material-symbols-outlined text-[20px]">live_tv</span> Live Sessions
                    </button>
                    <button
                        onClick={() => setActiveTab('jobs')}
                        className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all font-semibold text-sm ${
                        activeTab === 'jobs' ? 'bg-white text-primary shadow-lg scale-[1.02]' : 'text-white/80 hover:bg-white/10 hover:text-white'
                        }`}
                    >
                        <span className="material-symbols-outlined text-[20px]">work</span> Job Placements
                    </button>
                </>
            )}
        </nav>
        <div className="p-6 border-t border-white/10 space-y-4">
            <div className="bg-white/10 p-4 rounded-xl">
                <p className="text-xs text-white/70 mb-2">Logged in as</p>
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white text-primary flex items-center justify-center font-bold">
                        {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'A'}
                    </div>
                    <div className="flex flex-col">
                        <span className="font-headline font-bold text-sm">{currentUser?.name || 'Super Admin'}</span>
                        <span className="text-[10px] text-white/60 font-bold tracking-wider">{currentUser?.role?.replace('_', ' ')}</span>
                    </div>
                </div>
            </div>
            <button 
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl transition-all font-bold text-sm border border-red-500/20 shadow-sm"
            >
                <span className="material-symbols-outlined text-[20px]">logout</span>
                Logout Session
            </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* TOPBAR */}
        <header className="h-20 bg-white shadow-sm border-b border-gray-200 flex items-center justify-between px-4 md:px-8 z-10 shrink-0 gap-2">
          <div className="flex items-center gap-2 md:gap-4 flex-1 min-w-0">
            <span onClick={() => setIsMobileMenuOpen(true)} className="material-symbols-outlined text-gray-400 cursor-pointer hover:text-primary transition-colors shrink-0">menu</span>
            <div className="h-6 w-px bg-gray-200 mx-1 md:mx-2 shrink-0"></div>
            <h2 className="text-sm sm:text-base md:text-xl font-headline font-bold text-gray-800 uppercase tracking-wide truncate">
                {activeTab === 'admissions' && 'Admissions Data'}
                {activeTab === 'live_session_admissions' && 'Live Session Registrations'}
                {activeTab === 'competitive_exam_admissions' && 'Competitive Exam Admissions'}
                {activeTab === 'donations' && 'Donations Tracker'}
                {activeTab === 'courses' && 'Course Management'}
                {activeTab === 'diploma_courses' && 'Diploma/Degree Course Management'}
                {activeTab === 'competitive_exams' && 'Competitive Exam Management'}
                {activeTab === 'media' && 'Media Management'}
                {activeTab === 'blog' && 'Blog Management'}
                {activeTab === 'live_sessions' && 'Live Sessions Management'}
                {activeTab === 'joinees' && 'Join Requests'}
                {activeTab === 'dmf_members' && 'DMF Members'}
                {activeTab === 'jobs' && 'Job Placements Management'}
                {activeTab === 'job-applications' && 'Job Applications'}
                {activeTab === 'partner-requests' && 'Partnership Requests'}
                {activeTab === 'slot-bookings' && 'Slot Bookings'}
                {activeTab === 'projects' && 'Project Pitches'}
                {activeTab === 'csr_partners' && 'CSR Partners'}
                {activeTab === 'tasks' && 'Workspace Tasks'}
                {activeTab === 'attendance' && 'Attendance Records'}
                {activeTab === 'daily_tasks' && 'Daily Task Writes'}
                {activeTab === 'leave_requests' && 'Leave Requests'}
                {activeTab === 'team' && 'Team Management'}
                {activeTab === 'directory' && 'Employee Directory'}
                {activeTab === 'profile' && 'My Profile'}
            </h2>
          </div>
          <div className="flex items-center gap-3 md:gap-6 shrink-0">
            <NotificationBell currentUser={currentUser} />
            {canExportCurrentView && (
                <button onClick={handleExportCSV} className="flex items-center gap-2 px-2 md:px-4 py-2 bg-green-50 hover:bg-green-100 border border-green-200 rounded-lg text-green-700 hover:text-green-800 transition-all text-sm font-semibold shadow-sm">
                    <span className="material-symbols-outlined text-[18px]">download</span>
                    <span className="hidden md:inline">Export CSV</span>
                </button>
            )}
            <button onClick={fetchData} className="flex items-center gap-2 px-2 md:px-4 py-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-gray-600 hover:text-primary transition-all text-sm font-semibold shadow-sm">
                <span className={`material-symbols-outlined text-[18px] ${loading ? 'animate-spin' : ''}`}>refresh</span>
                <span className="hidden md:inline">Refresh Data</span>
            </button>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-50 p-8">
            
            {error && (
            <div className="max-w-6xl mx-auto bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-xl shadow-sm mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-medium">
                <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-red-500 text-2xl shrink-0">error</span>
                    <span>{error}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                    <button onClick={fetchData} className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-800 text-xs font-bold rounded-lg transition-colors flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">refresh</span> Retry
                    </button>
                    {error.includes('session') && (
                        <button onClick={handleLogout} className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1">
                            <span className="material-symbols-outlined text-[16px]">logout</span> Log Out
                        </button>
                    )}
                </div>
            </div>
            )}

            {loading ? (
            <div className="flex flex-col items-center justify-center h-64">
                <div className="w-12 h-12 border-4 border-gray-200 border-t-primary rounded-full animate-spin mb-4"></div>
                <p className="text-gray-500 font-medium">Loading remote data...</p>
            </div>
            ) : (
            <div className="max-w-7xl mx-auto space-y-6">

                {/* ---------- WORKSPACE TABS ---------- */}
                {activeTab === 'tasks' && <TasksTab currentUser={currentUser} isSuperDelegate={isSuperDelegate} setExportHandler={setExportHandler} externalNavigateTaskId={highlightedTaskId} />}
                {activeTab === 'attendance' && <AttendanceTab currentUser={currentUser} isSuperDelegate={isSuperDelegate} setExportHandler={setExportHandler} />}
                {activeTab === 'daily_tasks' && <DailyTaskTab currentUser={currentUser} isSuperDelegate={isSuperDelegate} setExportHandler={setExportHandler} />}
                {activeTab === 'leave_requests' && <LeaveRequestTab currentUser={currentUser} isSuperDelegate={isSuperDelegate} setExportHandler={setExportHandler} />}
                {activeTab === 'team' && <TeamTab currentUser={currentUser} setExportHandler={setExportHandler} />}
                {activeTab === 'directory' && <DirectoryTab />}
                {activeTab === 'blog' && <BlogAdminTab showToast={(msg) => alert(msg)} />}
                {activeTab === 'profile' && <ProfileTab currentUser={currentUser} />}
                
                {/* ---------- ADMISSIONS TAB ---------- */}
                {activeTab === 'admissions' && (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-6">
                                <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center">
                                    <span className="material-symbols-outlined text-3xl">group</span>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Total Admissions</p>
                                    <h3 className="text-3xl font-headline font-bold text-gray-800">{regularAdmissions.length}</h3>
                                </div>
                            </div>
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-6">
                                <div className="w-16 h-16 rounded-2xl bg-green-50 text-green-500 flex items-center justify-center">
                                    <span className="material-symbols-outlined text-3xl">trending_up</span>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Recent (7 Days)</p>
                                    <h3 className="text-3xl font-headline font-bold text-gray-800">+{recentAdmissionsCount}</h3>
                                </div>
                            </div>
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-6">
                                <div className="w-16 h-16 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center">
                                    <span className="material-symbols-outlined text-3xl">pending_actions</span>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Pending/Review</p>
                                    <h3 className="text-3xl font-headline font-bold text-gray-800">{pendingAdmissionsCount}</h3>
                                </div>
                            </div>
                        </div>

                        {showAnalytics ? (
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <div className="flex justify-between items-center mb-8 border-b border-gray-100 pb-4">
                                    <h3 className="font-headline font-bold text-2xl text-gray-800 flex items-center gap-2">
                                        <span className="material-symbols-outlined text-primary">pie_chart</span>
                                        Admissions Analytics
                                    </h3>
                                    <button onClick={() => setShowAnalytics(false)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-bold text-gray-600 hover:bg-gray-50 flex items-center gap-2 transition-colors">
                                        <span className="material-symbols-outlined text-[18px]">table_rows</span> View Data Table
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                    <div className="bg-slate-50 rounded-xl p-6 border border-gray-100 shadow-sm">
                                        <h4 className="font-bold text-gray-700 mb-6 text-center">Status Distribution</h4>
                                        <div className="h-64">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <PieChart>
                                                    <Pie data={admissionStatusData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}>
                                                        {admissionStatusData.map((entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                                        ))}
                                                    </Pie>
                                                    <Tooltip />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>
                                    <div className="bg-slate-50 rounded-xl p-6 border border-gray-100 shadow-sm">
                                        <h4 className="font-bold text-gray-700 mb-6 text-center">Application Trend Over Time</h4>
                                        <div className="h-64">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <BarChart data={admissionTrendData}>
                                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB"/>
                                                    <XAxis dataKey="date" tick={{fontSize: 12}} axisLine={false} tickLine={false} />
                                                    <YAxis tick={{fontSize: 12}} axisLine={false} tickLine={false} />
                                                    <Tooltip cursor={{fill: '#F3F4F6'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}/>
                                                    <Bar dataKey="count" fill="#FE9832" radius={[4, 4, 0, 0]} barSize={40} />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-visible relative">
                                <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white rounded-t-2xl">
                                    <h3 className="font-headline font-bold text-lg text-gray-800">Recent Applications</h3>
                                    <button onClick={() => setShowAnalytics(true)} className="text-sm px-4 py-2 bg-primary/10 rounded-lg font-bold text-primary hover:bg-primary/20 flex items-center gap-2 transition-colors">
                                        <span className="material-symbols-outlined text-[18px]">query_stats</span> View Analytics
                                    </button>
                                </div>
                                <div className="overflow-x-auto min-h-[300px]">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-gray-50 text-gray-500 font-semibold text-xs uppercase tracking-wider">
                                            <tr>
                                                <th className="px-6 py-4 border-b border-gray-200">Applicant Name</th>
                                                <th className="px-6 py-4 border-b border-gray-200">Course</th>
                                                <th className="px-6 py-4 border-b border-gray-200">Contact Info</th>
                                                <th className="px-6 py-4 border-b border-gray-200">Status</th>
                                                <th className="px-6 py-4 border-b border-gray-200">Date</th>
                                                <th className="px-6 py-4 border-b border-gray-200 text-center">Full Data</th>
                                                <th className="px-6 py-4 border-b border-gray-200 text-center">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 bg-white">
                                            {sortedAdmissions.length === 0 ? (
                                            <tr><td colSpan="6" className="py-12 text-center text-gray-400 font-medium">No records found.</td></tr>
                                            ) : (
                                            sortedAdmissions.map(adm => {
                                                const admStatus = adm.status || 'Pending';
                                                let statusColor = 'bg-yellow-100 text-yellow-700'; let dotColor = 'bg-yellow-500';
                                                if (admStatus === 'Approved') { statusColor = 'bg-green-100 text-green-700'; dotColor = 'bg-green-500'; }
                                                if (admStatus === 'Rejected') { statusColor = 'bg-red-100 text-red-700'; dotColor = 'bg-red-500'; }
                                                if (admStatus === 'Under Review') { statusColor = 'bg-blue-100 text-blue-700'; dotColor = 'bg-blue-500'; }

                                                const fullName = adm.fullName || (adm.firstName ? `${adm.firstName} ${adm.lastName}` : (adm.studentName || 'Unknown'));

                                                return (
                                                <tr key={adm._id} className="hover:bg-blue-50/30 transition-colors">
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-lg">
                                                                {fullName.charAt(0).toUpperCase()}
                                                            </div>
                                                            <div>
                                                                <div className="font-bold text-gray-800">{fullName}</div>
                                                                <div className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">{adm.age ? `${adm.age} yrs • ${adm.grade}` : 'Web Enrollment'}</div>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td className="px-6 py-4">
                                                        <div className="font-bold text-xs text-gray-600 uppercase tracking-tight">{adm.courseCategory || 'N/A'}</div>
                                                        <div className="text-sm text-primary font-bold">{adm.subCourse || 'N/A'}</div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="text-gray-800 font-medium text-xs">{adm.email || 'No Email'}</div>
                                                        <div className="text-gray-500 text-xs">{adm.contactNumber}</div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-widest ${statusColor}`}>
                                                            <div className={`w-1 h-1 rounded-full ${dotColor}`}></div>
                                                            {admStatus}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-gray-500 text-xs whitespace-nowrap">{new Date(adm.createdAt).toLocaleDateString()}</td>
                                                    <td className="px-6 py-4 text-center">
                                                        <button 
                                                            onClick={(e) => { e.stopPropagation(); setSelectedAdmissionDetails(adm); }}
                                                            className="p-1.5 rounded-lg text-primary hover:bg-primary/10 transition-colors"
                                                            title="View Full Data"
                                                        >
                                                            <span className="material-symbols-outlined text-[20px]">visibility</span>
                                                        </button>
                                                    </td>
                                                    <td className="px-6 py-4 text-center relative pointer-events-auto">
                                                        <button 
                                                            onClick={(e) => { e.stopPropagation(); setActionMenuOpenId(actionMenuOpenId === adm._id ? null : adm._id); }}
                                                            className={`p-1.5 rounded-lg transition-colors ${actionMenuOpenId === adm._id ? 'bg-gray-100 text-primary' : 'text-gray-400 hover:text-primary hover:bg-gray-50'}`}
                                                        >
                                                            <span className="material-symbols-outlined text-[20px]">more_vert</span>
                                                        </button>
                                                        
                                                        {actionMenuOpenId === adm._id && (
                                                            <div className="absolute right-12 top-8 w-48 bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-100 py-2 z-50 animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
                                                                <div className="px-4 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 border-b border-gray-50 text-left">Set Status</div>
                                                                <button onClick={() => updateAdmissionStatus(adm._id, 'Pending')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 font-medium"><div className="w-2 h-2 rounded-full bg-yellow-500"></div> Pending</button>
                                                                <button onClick={() => updateAdmissionStatus(adm._id, 'Under Review')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 font-medium"><div className="w-2 h-2 rounded-full bg-blue-500"></div> Under Review</button>
                                                                <button onClick={() => updateAdmissionStatus(adm._id, 'Approved')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 font-medium"><div className="w-2 h-2 rounded-full bg-green-500"></div> Approve</button>
                                                                <button onClick={() => updateAdmissionStatus(adm._id, 'Rejected')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 border-b border-gray-50 font-medium"><div className="w-2 h-2 rounded-full bg-red-500"></div> Reject</button>
                                                                <button onClick={() => deleteRecord('admission', adm._id)} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 mt-1 font-bold">
                                                                    <span className="material-symbols-outlined text-[16px]">delete</span> Delete Record
                                                                </button>
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                                );
                                            })
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* ---------- LIVE SESSION ADMISSIONS TAB ---------- */}
                {activeTab === 'live_session_admissions' && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-visible relative animate-in fade-in duration-300">
                        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white rounded-t-2xl">
                            <h3 className="font-headline font-bold text-lg text-gray-800">Live Session Registrations</h3>
                        </div>
                        <div className="overflow-x-auto min-h-[300px]">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 text-gray-500 font-semibold text-xs uppercase tracking-wider">
                                    <tr>
                                        <th className="px-6 py-4 border-b border-gray-200">Applicant Name</th>
                                        <th className="px-6 py-4 border-b border-gray-200">Session</th>
                                        <th className="px-6 py-4 border-b border-gray-200">Contact Info</th>
                                        <th className="px-6 py-4 border-b border-gray-200">Status</th>
                                        <th className="px-6 py-4 border-b border-gray-200">Date</th>
                                        <th className="px-6 py-4 border-b border-gray-200 text-center">Full Data</th>
                                        <th className="px-6 py-4 border-b border-gray-200 text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 bg-white">
                                    {liveSessionAdmissions.length === 0 ? (
                                    <tr><td colSpan="6" className="py-12 text-center text-gray-400 font-medium">No records found.</td></tr>
                                    ) : (
                                    liveSessionAdmissions.map(adm => {
                                        const admStatus = adm.status || 'Pending';
                                        let statusColor = 'bg-yellow-100 text-yellow-700'; let dotColor = 'bg-yellow-500';
                                        if (admStatus === 'Approved') { statusColor = 'bg-green-100 text-green-700'; dotColor = 'bg-green-500'; }
                                        if (admStatus === 'Rejected') { statusColor = 'bg-red-100 text-red-700'; dotColor = 'bg-red-500'; }
                                        if (admStatus === 'Under Review') { statusColor = 'bg-blue-100 text-blue-700'; dotColor = 'bg-blue-500'; }

                                        const fullName = adm.fullName || (adm.firstName ? `${adm.firstName} ${adm.lastName}` : (adm.studentName || 'Unknown'));

                                        return (
                                        <tr key={adm._id} className="hover:bg-blue-50/30 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-lg">
                                                        {fullName.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-gray-800">{fullName}</div>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-6 py-4">
                                                <div className="font-bold text-xs text-gray-600 uppercase tracking-tight">{adm.courseCategory || 'N/A'}</div>
                                                <div className="text-sm text-primary font-bold">{adm.subCourse || 'N/A'}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-gray-800 font-medium text-xs">{adm.email || 'No Email'}</div>
                                                <div className="text-gray-500 text-xs">{adm.contactNumber}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-widest ${statusColor}`}>
                                                    <div className={`w-1 h-1 rounded-full ${dotColor}`}></div>
                                                    {admStatus}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-gray-500 text-xs whitespace-nowrap">{new Date(adm.createdAt).toLocaleDateString()}</td>
                                            <td className="px-6 py-4 text-center">
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); setSelectedAdmissionDetails(adm); }}
                                                    className="p-1.5 rounded-lg text-primary hover:bg-primary/10 transition-colors"
                                                    title="View Full Data"
                                                >
                                                    <span className="material-symbols-outlined text-[20px]">visibility</span>
                                                </button>
                                            </td>
                                            <td className="px-6 py-4 text-center relative pointer-events-auto">
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); setActionMenuOpenId(actionMenuOpenId === adm._id ? null : adm._id); }}
                                                    className={`p-1.5 rounded-lg transition-colors ${actionMenuOpenId === adm._id ? 'bg-gray-100 text-primary' : 'text-gray-400 hover:text-primary hover:bg-gray-50'}`}
                                                >
                                                    <span className="material-symbols-outlined text-[20px]">more_vert</span>
                                                </button>
                                                
                                                {actionMenuOpenId === adm._id && (
                                                    <div className="absolute right-12 top-8 w-48 bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-100 py-2 z-50 animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
                                                        <div className="px-4 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 border-b border-gray-50 text-left">Set Status</div>
                                                        <button onClick={() => updateAdmissionStatus(adm._id, 'Pending')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 font-medium"><div className="w-2 h-2 rounded-full bg-yellow-500"></div> Pending</button>
                                                        <button onClick={() => updateAdmissionStatus(adm._id, 'Under Review')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 font-medium"><div className="w-2 h-2 rounded-full bg-blue-500"></div> Under Review</button>
                                                        <button onClick={() => updateAdmissionStatus(adm._id, 'Approved')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 font-medium"><div className="w-2 h-2 rounded-full bg-green-500"></div> Approve</button>
                                                        <button onClick={() => updateAdmissionStatus(adm._id, 'Rejected')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 border-b border-gray-50 font-medium"><div className="w-2 h-2 rounded-full bg-red-500"></div> Reject</button>
                                                        <button onClick={() => deleteRecord('admission', adm._id)} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 mt-1 font-bold">
                                                            <span className="material-symbols-outlined text-[16px]">delete</span> Delete Record
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                        );
                                    })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* ---------- COMP EXAM ADMISSIONS TAB ---------- */}
                {activeTab === 'competitive_exam_admissions' && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-visible relative">
                        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white rounded-t-2xl">
                            <h3 className="font-headline font-bold text-lg text-gray-800">Competitive Exam Registrations</h3>
                        </div>
                        <div className="overflow-x-auto min-h-[300px]">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 text-gray-500 font-semibold text-xs uppercase tracking-wider">
                                    <tr>
                                        <th className="px-6 py-4 border-b border-gray-200">Applicant Details</th>
                                        <th className="px-6 py-4 border-b border-gray-200">Target Streams</th>
                                        <th className="px-6 py-4 border-b border-gray-200">Background</th>
                                        <th className="px-6 py-4 border-b border-gray-200">Status</th>
                                        <th className="px-6 py-4 border-b border-gray-200">Date & Time</th>
                                        <th className="px-6 py-4 border-b border-gray-200 text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 bg-white">
                                    {compExamAdmissions.length === 0 ? (
                                        <tr><td colSpan="6" className="py-12 text-center text-gray-400 font-medium">No records found.</td></tr>
                                    ) : (
                                        compExamAdmissions.map(adm => {
                                            const admStatus = adm.status || 'Pending';
                                            let statusColor = 'bg-yellow-100 text-yellow-700'; let dotColor = 'bg-yellow-500';
                                            if (admStatus === 'Approved') { statusColor = 'bg-green-100 text-green-700'; dotColor = 'bg-green-500'; }
                                            if (admStatus === 'Rejected') { statusColor = 'bg-red-100 text-red-700'; dotColor = 'bg-red-500'; }
                                            if (admStatus === 'Under Review') { statusColor = 'bg-blue-100 text-blue-700'; dotColor = 'bg-blue-500'; }

                                            return (
                                                <tr key={adm._id} className="hover:bg-blue-50/30 transition-colors">
                                                    <td className="px-6 py-4">
                                                        <div className="font-bold text-gray-800">{adm.fullName}</div>
                                                        <div className="text-xs text-gray-500">{adm.email}</div>
                                                        <div className="text-[10px] text-gray-400 font-medium uppercase">{adm.mobileNumber}</div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex flex-wrap gap-1">
                                                            {adm.targetStream && adm.targetStream.map(stream => (
                                                                <span key={stream} className="bg-primary/10 text-primary text-[10px] font-bold uppercase px-2 py-0.5 rounded-md">{stream}</span>
                                                            ))}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="font-bold text-xs text-gray-600">{adm.highestQualification} ({adm.yearOfPassing})</div>
                                                        <div className="text-xs text-gray-500">{adm.currentCity} • {adm.preferredMedium}</div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-widest ${statusColor}`}>
                                                            <div className={`w-1 h-1 rounded-full ${dotColor}`}></div>
                                                            {admStatus}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-gray-500 text-xs">{new Date(adm.createdAt).toLocaleDateString()}</td>
                                                    <td className="px-6 py-4 text-center relative pointer-events-auto">
                                                        <button 
                                                            onClick={(e) => { e.stopPropagation(); setActionMenuOpenId(actionMenuOpenId === adm._id ? null : adm._id); }}
                                                            className={`p-1.5 rounded-lg transition-colors ${actionMenuOpenId === adm._id ? 'bg-gray-100 text-primary' : 'text-gray-400 hover:text-primary hover:bg-gray-50'}`}
                                                        >
                                                            <span className="material-symbols-outlined text-[20px]">more_vert</span>
                                                        </button>
                                                        
                                                        {actionMenuOpenId === adm._id && (
                                                            <div className="absolute right-12 top-8 w-48 bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-100 py-2 z-50 animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
                                                                <div className="px-4 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 border-b border-gray-50 text-left">Set Status</div>
                                                                <button onClick={() => updateCompExamAdmissionStatus(adm._id, 'Pending')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 font-medium"><div className="w-2 h-2 rounded-full bg-yellow-500"></div> Pending</button>
                                                                <button onClick={() => updateCompExamAdmissionStatus(adm._id, 'Under Review')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 font-medium"><div className="w-2 h-2 rounded-full bg-blue-500"></div> Under Review</button>
                                                                <button onClick={() => updateCompExamAdmissionStatus(adm._id, 'Approved')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 font-medium"><div className="w-2 h-2 rounded-full bg-green-500"></div> Approve</button>
                                                                <button onClick={() => updateCompExamAdmissionStatus(adm._id, 'Rejected')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 border-b border-gray-50 font-medium"><div className="w-2 h-2 rounded-full bg-red-500"></div> Reject</button>
                                                                <button onClick={() => deleteRecord('competitive-exam-admission', adm._id)} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 mt-1 font-bold">
                                                                    <span className="material-symbols-outlined text-[16px]">delete</span> Delete Record
                                                                </button>
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* ---------- DONATIONS TAB ---------- */}
                {activeTab === 'donations' && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-visible relative">
                        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white rounded-t-2xl">
                            <h3 className="font-headline font-bold text-lg text-gray-800">Recent Transactions</h3>
                        </div>
                        <div className="overflow-x-auto min-h-[300px]">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 text-gray-500 font-semibold text-xs uppercase tracking-wider">
                                    <tr>
                                        <th className="px-6 py-4 border-b border-gray-200">Donor Details</th>
                                        <th className="px-6 py-4 border-b border-gray-200">Amount</th>
                                        <th className="px-6 py-4 border-b border-gray-200">Status</th>
                                        <th className="px-6 py-4 border-b border-gray-200">Date & Time</th>
                                        <th className="px-6 py-4 border-b border-gray-200 text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 bg-white">
                                    {sortedDonations.length === 0 ? (
                                        <tr><td colSpan="5" className="py-12 text-center text-gray-400 font-medium">No records found.</td></tr>
                                    ) : (
                                    sortedDonations.map(don => (
                                        <tr key={don._id} className="hover:bg-secondary-container/5 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-secondary-container/20 text-secondary-container flex items-center justify-center font-bold text-lg">
                                                        {don.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-gray-800">{don.name}</div>
                                                        <div className="text-xs text-gray-500">{don.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4"><span className="font-headline font-bold text-lg text-gray-800">₹{don.amount.toLocaleString()}</span></td>
                                            <td className="px-6 py-4">
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-green-100 text-green-700">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>Completed
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-gray-500">{new Date(don.createdAt).toLocaleDateString()}</td>
                                            <td className="px-6 py-4 text-center relative pointer-events-auto">
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); setActionMenuOpenId(actionMenuOpenId === don._id ? null : don._id); }}
                                                    className={`p-1.5 rounded-lg transition-colors ${actionMenuOpenId === don._id ? 'bg-gray-100 text-primary' : 'text-gray-400 hover:text-primary hover:bg-gray-50'}`}
                                                >
                                                    <span className="material-symbols-outlined text-[20px]">more_vert</span>
                                                </button>
                                                {actionMenuOpenId === don._id && (
                                                    <div className="absolute right-12 top-8 w-48 bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-100 py-2 z-50 animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
                                                        <button onClick={() => deleteRecord('donation', don._id)} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                                                            <span className="material-symbols-outlined text-[16px]">delete</span> Delete Record
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    )))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* ---------- COURSES TAB ---------- */}
                {activeTab === 'courses' && (
                    <div className="space-y-6 animate-in fade-in duration-300">
                        <div className="flex justify-between items-center">
                            <h3 className="font-headline font-bold text-2xl text-gray-800">Course Offerings</h3>
                            <button onClick={() => { if (!showCourseForm) setEditingId(null); setShowCourseForm(!showCourseForm); }} className="px-4 py-2 bg-primary text-white rounded-lg font-bold hover:bg-primary-hover flex items-center gap-2 shadow-md transition-all">
                                <span className="material-symbols-outlined text-[18px]">add</span> {showCourseForm ? 'Cancel' : 'Add New Course'}
                            </button>
                        </div>

                        {showCourseForm && (
                            <form onSubmit={createCourse} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                                <h4 className="font-bold text-gray-800 border-b border-gray-100 pb-3 mb-6">Create New Course</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Course Name</label>
                                        <input type="text" required value={courseForm.courseName} onChange={e => setCourseForm({...courseForm, courseName: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Category</label>
                                        <select value={courseForm.category} onChange={e => setCourseForm({...courseForm, category: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none">
                                            <option>General</option>
                                            <option>Language</option>
                                            <option>CSR</option>
                                            <option>Technical Skills</option>
                                            <option>Soft Skills</option>
                                        </select>
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
                                        <textarea required value={courseForm.description} onChange={e => setCourseForm({...courseForm, description: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" rows="3"></textarea>
                                    </div>

                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Upload Course Brochure (Image/PDF)</label>
                                        <input type="file" accept="image/*,application/pdf" onChange={e => setCourseForm({...courseForm, brochure: e.target.files[0]})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                        {editingId && <p className="text-[10px] text-gray-400 mt-1 italic">Leave empty to keep existing brochure</p>}
                                    </div>
                                </div>
                                <div className="mt-8 flex justify-end">
                                    <button type="submit" className="px-6 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors shadow-sm">{editingId ? 'Save Changes' : 'Save Course'}</button>
                                </div>
                            </form>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {courses.length === 0 ? (
                                <p className="col-span-full py-8 text-center text-gray-400 font-medium">No courses available. Create one to get started.</p>
                            ) : (
                                courses.map(course => (
                                    <div key={course._id} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow relative">
                                        <div className="p-6">
                                            <div className="flex justify-between items-start mb-4">
                                                <span className="bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">{course.category}</span>
                                                <div className="flex gap-2">
                                                    <button onClick={() => openEditForm('course', course)} className="text-gray-300 hover:text-blue-500 transition-colors p-1"><span className="material-symbols-outlined text-[20px]">edit</span></button>
                                                    <button onClick={() => deleteRecord('course', course._id)} className="text-gray-300 hover:text-red-500 transition-colors p-1"><span className="material-symbols-outlined text-[20px]">delete</span></button>
                                                </div>
                                            </div>
                                            <h4 className="font-headline font-bold text-xl text-gray-800 mb-2">{course.courseName}</h4>
                                            <p className="text-sm text-gray-500 mb-6 line-clamp-2">{course.description}</p>
                                            {course.brochure && (
                                                <div className="flex items-center gap-1 text-xs font-bold text-green-600">
                                                    <span className="material-symbols-outlined text-[16px]">check_circle</span>
                                                    <span>Supportive Doc Uploaded</span>
                                                    <a href={`${API_URL}${course.brochure}`} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline flex items-center gap-0.5 ml-auto">
                                                        View <span className="material-symbols-outlined text-[12px]">open_in_new</span>
                                                    </a>
                                                </div>
                                            )}

                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                {/* ---------- DIPLOMA COURSES TAB ---------- */}
                {activeTab === 'diploma_courses' && (
                    <div className="space-y-6 animate-in fade-in duration-300">
                        <div className="flex justify-between items-center">
                            <h3 className="font-headline font-bold text-2xl text-gray-800">Diploma/Degree Course Offerings</h3>
                            <button onClick={() => { if (!showDiplomaCourseForm) setEditingId(null); setShowDiplomaCourseForm(!showDiplomaCourseForm); }} className="px-4 py-2 bg-primary text-white rounded-lg font-bold hover:bg-primary-hover flex items-center gap-2 shadow-md transition-all">
                                <span className="material-symbols-outlined text-[18px]">add</span> {showDiplomaCourseForm ? 'Cancel' : 'Add New Course'}
                            </button>
                        </div>

                        {showDiplomaCourseForm && (
                            <form onSubmit={createDiplomaCourse} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                                <h4 className="font-bold text-gray-800 border-b border-gray-100 pb-3 mb-6">{editingId ? 'Edit' : 'Create New'} Diploma/Degree Course</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Course Name</label>
                                        <input type="text" required value={diplomaCourseForm.courseName} onChange={e => setDiplomaCourseForm({...diplomaCourseForm, courseName: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Category</label>
                                        <select value={diplomaCourseForm.category} onChange={e => setDiplomaCourseForm({...diplomaCourseForm, category: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none">
                                            <option>General</option>
                                            <option>Language</option>
                                            <option>Technical Skills</option>
                                            <option>Soft Skills</option>
                                        </select>
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
                                        <textarea required value={diplomaCourseForm.description} onChange={e => setDiplomaCourseForm({...diplomaCourseForm, description: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" rows="6"></textarea>
                                    </div>
                                </div>
                                <div className="mt-8 flex justify-end">
                                    <button type="submit" className="px-6 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors shadow-sm">{editingId ? 'Save Changes' : 'Save Course'}</button>
                                </div>
                            </form>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {diplomaCourses.length === 0 ? (
                                <p className="col-span-full py-8 text-center text-gray-400 font-medium">No diploma/degree courses yet. Create one to get started.</p>
                            ) : (
                                diplomaCourses.map(course => (
                                    <div key={course._id} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow relative">
                                        <div className="p-6">
                                            <div className="flex justify-between items-start mb-4">
                                                <span className="bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">{course.category}</span>
                                                <div className="flex gap-2">
                                                    <button onClick={() => openEditForm('diploma-course', course)} className="text-gray-300 hover:text-blue-500 transition-colors p-1"><span className="material-symbols-outlined text-[20px]">edit</span></button>
                                                    <button onClick={async () => {
                                                        if (!window.confirm('Delete this course?')) return;
                                                        const res = await authFetch(`${API_URL}/api/diploma-courses/${course._id}`, { method: 'DELETE' });
                                                        if (res.ok) fetchData();
                                                        else alert('Failed to delete course');
                                                    }} className="text-gray-300 hover:text-red-500 transition-colors p-1"><span className="material-symbols-outlined text-[20px]">delete</span></button>
                                                </div>
                                            </div>
                                            <h4 className="font-headline font-bold text-xl text-gray-800 mb-2">{course.courseName}</h4>
                                            <p className="text-sm text-gray-500 line-clamp-3 whitespace-pre-wrap">{course.description}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                {/* ---------- COMPETITIVE EXAMS TAB ---------- */}
                {activeTab === 'competitive_exams' && (
                    <div className="space-y-6 animate-in fade-in duration-300">
                        <div className="flex justify-between items-center">
                            <h3 className="font-headline font-bold text-2xl text-gray-800">Competitive Exam Details</h3>
                            <button onClick={() => { if (!showCompetitiveExamForm) setEditingId(null); setShowCompetitiveExamForm(!showCompetitiveExamForm); }} className="px-4 py-2 bg-primary text-white rounded-lg font-bold hover:bg-primary-hover flex items-center gap-2 shadow-md transition-all">
                                <span className="material-symbols-outlined text-[18px]">add</span> {showCompetitiveExamForm ? 'Cancel' : 'Add New Exam'}
                            </button>
                        </div>

                        {showCompetitiveExamForm && (
                            <form onSubmit={createCompetitiveExam} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                                <h4 className="font-bold text-gray-800 border-b border-gray-100 pb-3 mb-6">{editingId ? 'Edit' : 'Create New'} Competitive Exam Detail</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Exam Name</label>
                                        <input type="text" required value={competitiveExamForm.examName} onChange={e => setCompetitiveExamForm({...competitiveExamForm, examName: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Category</label>
                                        <select value={competitiveExamForm.category} onChange={e => setCompetitiveExamForm({...competitiveExamForm, category: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none">
                                            <option>General</option>
                                            <option>Civil Services</option>
                                            <option>Banking</option>
                                            <option>Technical/Staff</option>
                                            <option>Railways</option>
                                            <option>Defense</option>
                                            <option>Others</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Level</label>
                                        <select value={competitiveExamForm.level} onChange={e => setCompetitiveExamForm({...competitiveExamForm, level: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none">
                                            <option>State Level</option>
                                            <option>Central Level</option>
                                        </select>
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Overview</label>
                                        <textarea required value={competitiveExamForm.overview} onChange={e => setCompetitiveExamForm({...competitiveExamForm, overview: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" rows="3"></textarea>
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Eligibility</label>
                                        <textarea required value={competitiveExamForm.eligibility} onChange={e => setCompetitiveExamForm({...competitiveExamForm, eligibility: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" rows="3"></textarea>
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Exam Pattern</label>
                                        {competitiveExamForm.pattern.map((p, index) => (
                                            <div key={index} className="flex gap-4 mb-2 items-center">
                                                <input type="text" placeholder="Stage (e.g. Prelims)" required value={p.stage} onChange={e => {
                                                    const newPattern = [...competitiveExamForm.pattern];
                                                    newPattern[index].stage = e.target.value;
                                                    setCompetitiveExamForm({...competitiveExamForm, pattern: newPattern});
                                                }} className="w-1/3 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                                <input type="text" placeholder="Description" required value={p.desc} onChange={e => {
                                                    const newPattern = [...competitiveExamForm.pattern];
                                                    newPattern[index].desc = e.target.value;
                                                    setCompetitiveExamForm({...competitiveExamForm, pattern: newPattern});
                                                }} className="w-2/3 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                                <button type="button" onClick={() => {
                                                    const newPattern = competitiveExamForm.pattern.filter((_, i) => i !== index);
                                                    setCompetitiveExamForm({...competitiveExamForm, pattern: newPattern});
                                                }} className="text-red-500 material-symbols-outlined hover:bg-red-50 p-2 rounded-full">delete</button>
                                            </div>
                                        ))}
                                        <button type="button" onClick={() => {
                                            setCompetitiveExamForm({...competitiveExamForm, pattern: [...competitiveExamForm.pattern, {stage: '', desc: ''}]});
                                        }} className="mt-2 text-sm text-primary font-bold hover:underline">+ Add Stage</button>
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Upload Supportive Document (Image/PDF)</label>
                                        <input type="file" accept="image/*,application/pdf" onChange={e => setCompetitiveExamForm({...competitiveExamForm, brochure: e.target.files[0]})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                        {editingId && <p className="text-[10px] text-gray-400 mt-1 italic">Leave empty to keep existing document</p>}
                                    </div>
                                </div>
                                <div className="mt-8 flex justify-end">
                                    <button type="submit" className="px-6 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors shadow-sm">{editingId ? 'Save Changes' : 'Save Exam'}</button>
                                </div>
                            </form>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {competitiveExams.length === 0 ? (
                                <p className="col-span-full py-8 text-center text-gray-400 font-medium">No competitive exam details yet. Create one to get started.</p>
                            ) : (
                                competitiveExams.map(exam => (
                                    <div key={exam._id} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow relative">
                                        <div className="p-6">
                                            <div className="flex justify-between items-start mb-4">
                                                <span className="bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">{exam.category}</span>
                                                <div className="flex gap-2">
                                                    <button onClick={() => openEditForm('competitive-exam', exam)} className="text-gray-300 hover:text-blue-500 transition-colors p-1"><span className="material-symbols-outlined text-[20px]">edit</span></button>
                                                    <button onClick={() => deleteRecord('competitive-exam', exam._id)} className="text-gray-300 hover:text-red-500 transition-colors p-1"><span className="material-symbols-outlined text-[20px]">delete</span></button>
                                                </div>
                                            </div>
                                            <h4 className="font-headline font-bold text-xl text-gray-800 mb-2">{exam.examName}</h4>
                                            <p className="text-sm text-gray-500 mb-4 line-clamp-3 whitespace-pre-wrap">{exam.overview}</p>
                                            {exam.brochure && (
                                                <div className="flex items-center gap-1 text-xs font-bold text-green-600">
                                                    <span className="material-symbols-outlined text-[16px]">check_circle</span>
                                                    <span>Supportive Doc Uploaded</span>
                                                    <a href={`${API_URL}${exam.brochure}`} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline flex items-center gap-0.5 ml-auto">
                                                        View <span className="material-symbols-outlined text-[12px]">open_in_new</span>
                                                    </a>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                {/* ---------- MEDIA TAB ---------- */}
                {activeTab === 'media' && (
                    <div className="space-y-6 animate-in fade-in duration-300">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <h3 className="font-headline font-bold text-2xl text-gray-800">Media CMS <span className="text-sm font-normal text-gray-500 bg-gray-100 px-3 py-1 rounded-full uppercase tracking-widest">{mediaSubTab}</span></h3>
                            <div className="flex flex-wrap gap-2">
                                <button onClick={() => setMediaSubTab('photos')} className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${mediaSubTab === 'photos' ? 'bg-primary text-white shadow-md' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>Photos</button>
                                <button onClick={() => setMediaSubTab('videos')} className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${mediaSubTab === 'videos' ? 'bg-primary text-white shadow-md' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>Videos</button>
                                <button onClick={() => setMediaSubTab('publications')} className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${mediaSubTab === 'publications' ? 'bg-primary text-white shadow-md' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>Publications</button>
                                <button onClick={() => setMediaSubTab('press')} className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${mediaSubTab === 'press' ? 'bg-primary text-white shadow-md' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>Press</button>
                            </div>
                        </div>

                        {/* SUBTAB: PHOTOS */}
                        {mediaSubTab === 'photos' && (
                            <div className="space-y-6 animate-in fade-in">
                                <button onClick={() => { if (!showMediaForm) setEditingId(null); setShowMediaForm(!showMediaForm); }} className="px-4 py-2 bg-primary text-white rounded-lg font-bold hover:bg-primary-hover flex items-center gap-2 shadow-md transition-all w-fit">
                                    <span className="material-symbols-outlined text-[18px]">add_photo_alternate</span> {showMediaForm ? 'Cancel' : 'Upload New Photo'}
                                </button>
                                {showMediaForm && (
                                    <form onSubmit={createMedia} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                                        <h4 className="font-bold text-gray-800 border-b border-gray-100 pb-3 mb-6">Upload Photo Entry</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="md:col-span-2">
                                                <label className="block text-sm font-bold text-gray-700 mb-2">Upload Image File</label>
                                                <input type="file" required accept="image/*" onChange={e => setMediaForm({...mediaForm, file: e.target.files[0]})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">Title / Description</label>
                                                <input type="text" required value={mediaForm.title} onChange={e => setMediaForm({...mediaForm, title: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">Display Date (e.g. April 2026)</label>
                                                <input type="text" value={mediaForm.date} onChange={e => setMediaForm({...mediaForm, date: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                            </div>
                                            
                                            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div>
                                                    <label className="block text-sm font-bold text-gray-700 mb-2">Category Flag</label>
                                                    <select value={mediaForm.isCustomCategory ? 'Custom' : mediaForm.category} onChange={e => {
                                                        if (e.target.value === 'Custom') setMediaForm({...mediaForm, isCustomCategory: true});
                                                        else setMediaForm({...mediaForm, isCustomCategory: false, category: e.target.value});
                                                    }} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none">
                                                        <option value="Events">Events</option>
                                                        <option value="Programmes">Programmes</option>
                                                        <option value="Community">Community</option>
                                                        <option value="Visitors">Visitors</option>
                                                        <option value="MoU">MoU</option>
                                                        <option value="Custom">-- Custom Category --</option>
                                                    </select>
                                                </div>
                                                {mediaForm.isCustomCategory && (
                                                    <div>
                                                        <label className="block text-sm font-bold text-gray-700 mb-2">Custom Category</label>
                                                        <input type="text" required placeholder="Type custom category name..." value={mediaForm.customCategory} onChange={e => setMediaForm({...mediaForm, customCategory: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <div className="mt-8 flex justify-end">
                                            <button type="submit" className="px-6 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary-hover transition-colors shadow-sm">{editingId ? 'Save Changes' : 'Publish Photo'}</button>
                                        </div>
                                    </form>
                                )}
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                                    {mediaItems.length === 0 ? <p className="col-span-full py-8 text-center text-gray-400 font-medium">No photos found.</p> : mediaItems.map(item => (
                                        <div key={item._id} className="group flex flex-col bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden relative">
                                            <div className="absolute top-2 right-2 flex gap-1 z-10 opacity-0 group-hover:opacity-100 transition-all">
                                                <button type="button" onClick={(e) => { e.stopPropagation(); openEditForm('media', item); }} className="bg-blue-500/80 hover:bg-blue-600 text-white w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm shadow-md">
                                                    <span className="material-symbols-outlined text-[16px]">edit</span>
                                                </button>
                                                <button type="button" onClick={(e) => { e.stopPropagation(); deleteRecord('media', item._id); }} className="bg-black/50 hover:bg-red-500 text-white w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm shadow-md">
                                                    <span className="material-symbols-outlined text-[16px]">delete</span>
                                                </button>
                                            </div>
                                            <div className="aspect-[4/3] bg-gray-100 relative">
                                                <img src={item.src && item.src.startsWith('/uploads') ? `${API_URL}${item.src}` : item.src} alt={item.title} className="w-full h-full object-cover" />
                                                <div className="absolute top-2 left-2 bg-primary text-white text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded">{item.category}</div>
                                            </div>
                                            <div className="p-4">
                                                <h4 className="font-headline font-bold text-gray-800 text-sm mb-1 line-clamp-2 leading-snug">{item.title}</h4>
                                                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">{item.date}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* SUBTAB: VIDEOS */}
                        {mediaSubTab === 'videos' && (
                            <div className="space-y-6 animate-in fade-in">
                                <button onClick={() => { if (!showVideoForm) setEditingId(null); setShowVideoForm(!showVideoForm); }} className="px-4 py-2 bg-primary text-white rounded-lg font-bold hover:bg-primary-hover flex items-center gap-2 shadow-md transition-all w-fit">
                                    <span className="material-symbols-outlined text-[18px]">video_call</span> {showVideoForm ? 'Cancel' : 'Add New Video'}
                                </button>
                                {showVideoForm && (
                                    <form onSubmit={createVideo} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                                        <h4 className="font-bold text-gray-800 border-b border-gray-100 pb-3 mb-6">Upload Video Metadata</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">Upload Thumbnail Image</label>
                                                <input type="file" accept="image/*" onChange={e => setVideoForm({...videoForm, file: e.target.files[0]})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">Video Link (YouTube URL)</label>
                                                <input type="url" required value={videoForm.link} onChange={e => setVideoForm({...videoForm, link: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">Video Title</label>
                                                <input type="text" required value={videoForm.title} onChange={e => setVideoForm({...videoForm, title: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">Duration (e.g. 5:30)</label>
                                                <input type="text" value={videoForm.duration} onChange={e => setVideoForm({...videoForm, duration: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                            </div>
                                            <div className="md:col-span-2">
                                                <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
                                                <textarea rows="3" required value={videoForm.desc} onChange={e => setVideoForm({...videoForm, desc: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none"></textarea>
                                            </div>
                                        </div>
                                        <div className="mt-8 flex justify-end">
                                            <button type="submit" className="px-6 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary-hover transition-colors shadow-sm">{editingId ? 'Save Changes' : 'Publish Video'}</button>
                                        </div>
                                    </form>
                                )}
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                                    {videos.length === 0 ? <p className="col-span-full py-8 text-center text-gray-400 font-medium">No videos found.</p> : videos.map(vid => (
                                        <div key={vid._id} className="group relative bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                                            <div className="absolute top-2 right-2 flex gap-1 z-10 opacity-0 group-hover:opacity-100 transition-all">
                                                <button type="button" onClick={(e) => { e.stopPropagation(); openEditForm('video', vid); }} className="bg-blue-500 text-white w-8 h-8 rounded-full flex items-center justify-center shadow-md">
                                                    <span className="material-symbols-outlined text-[16px]">edit</span>
                                                </button>
                                                <button type="button" onClick={(e) => { e.stopPropagation(); deleteRecord('video', vid._id); }} className="bg-red-500 text-white w-8 h-8 rounded-full flex items-center justify-center shadow-md">
                                                    <span className="material-symbols-outlined text-[16px]">delete</span>
                                                </button>
                                            </div>
                                            <div className="aspect-video relative overflow-hidden bg-gray-100">
                                                <img src={vid.thumb && vid.thumb.startsWith('/uploads') ? `${API_URL}${vid.thumb}` : vid.thumb} className="w-full h-full object-cover" alt="Video" />
                                                <div className="absolute inset-0 bg-black/30 flex items-center justify-center"><span className="material-symbols-outlined text-4xl text-white opacity-80 border-2 border-white rounded-full">play_arrow</span></div>
                                            </div>
                                            <div className="p-4">
                                                <h4 className="font-bold text-gray-800 text-base mb-1 line-clamp-2">{vid.title}</h4>
                                                <p className="text-gray-500 text-xs line-clamp-2">{vid.desc}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* SUBTAB: PUBLICATIONS */}
                        {mediaSubTab === 'publications' && (
                            <div className="space-y-6 animate-in fade-in">
                                <button onClick={() => { if (!showPubForm) setEditingId(null); setShowPubForm(!showPubForm); }} className="px-4 py-2 bg-primary text-white rounded-lg font-bold hover:bg-primary-hover flex items-center gap-2 shadow-md transition-all w-fit">
                                    <span className="material-symbols-outlined text-[18px]">library_books</span> {showPubForm ? 'Cancel' : 'Add New Publication'}
                                </button>
                                {showPubForm && (
                                    <form onSubmit={createPub} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                                        <h4 className="font-bold text-gray-800 border-b border-gray-100 pb-3 mb-6">Upload Publication</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">Upload Cover Image</label>
                                                <input type="file" accept="image/*" onChange={e => setPubForm({...pubForm, imgFile: e.target.files[0]})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">Upload PDF Document</label>
                                                <input type="file" accept="application/pdf" onChange={e => setPubForm({...pubForm, pdfFile: e.target.files[0]})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">Publication Title</label>
                                                <input type="text" value={pubForm.title} onChange={e => setPubForm({...pubForm, title: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                            </div>
                                            <div className="flex items-center gap-3 mt-8">
                                                <input type="checkbox" id="soonCheck" checked={pubForm.soon} onChange={e => setPubForm({...pubForm, soon: e.target.checked})} className="w-5 h-5 accent-primary rounded cursor-pointer" />
                                                <label htmlFor="soonCheck" className="text-sm font-bold text-gray-700 cursor-pointer">Mark as "Coming Soon"</label>
                                            </div>
                                        </div>
                                        <div className="mt-8 flex justify-end">
                                            <button type="submit" className="px-6 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary-hover transition-colors shadow-sm">{editingId ? 'Save Changes' : 'Publish Document'}</button>
                                        </div>
                                    </form>
                                )}
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                                    {publications.length === 0 ? <p className="col-span-full py-8 text-center text-gray-400 font-medium">No publications found.</p> : publications.map(pub => (
                                        <div key={pub._id} className="group relative bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                                            <div className="absolute top-2 right-2 flex gap-1 z-10 opacity-0 group-hover:opacity-100 transition-all">
                                                <button type="button" onClick={(e) => { e.stopPropagation(); openEditForm('pub', pub); }} className="bg-blue-500 text-white w-8 h-8 rounded-full flex items-center justify-center shadow-md">
                                                    <span className="material-symbols-outlined text-[16px]">edit</span>
                                                </button>
                                                <button type="button" onClick={(e) => { e.stopPropagation(); deleteRecord('publication', pub._id); }} className="bg-red-500 text-white w-8 h-8 rounded-full flex items-center justify-center shadow-md">
                                                    <span className="material-symbols-outlined text-[16px]">delete</span>
                                                </button>
                                            </div>
                                            <div className="aspect-[3/4] bg-gray-50 flex items-center justify-center">
                                                {pub.img ? <img src={pub.img && pub.img.startsWith('/uploads') ? `${API_URL}${pub.img}` : pub.img} className="w-full h-full object-cover" alt="Cover" /> : <span className="material-symbols-outlined text-4xl text-gray-300">book</span>}
                                                {pub.soon && <div className="absolute inset-0 bg-black/50 flex items-center justify-center uppercase tracking-widest text-white font-bold text-xs">Soon</div>}
                                            </div>
                                            <div className="p-3 text-center border-t border-gray-100">
                                                <h4 className="font-bold text-sm text-gray-700 truncate">{pub.title || 'Untitled'}</h4>
                                                {pub.pdf && !pub.soon && <a href={pub.pdf} target="_blank" rel="noopener noreferrer" className="text-xs text-primary font-bold hover:underline mt-1 inline-block">View PDF</a>}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* SUBTAB: PRESS */}
                        {mediaSubTab === 'press' && (
                            <div className="space-y-6 animate-in fade-in">
                                <button onClick={() => { if (!showPressForm) setEditingId(null); setShowPressForm(!showPressForm); }} className="px-4 py-2 bg-primary text-white rounded-lg font-bold hover:bg-primary-hover flex items-center gap-2 shadow-md transition-all w-fit">
                                    <span className="material-symbols-outlined text-[18px]">newspaper</span> {showPressForm ? 'Cancel' : 'Add New Press Coverage'}
                                </button>
                                {showPressForm && (
                                    <form onSubmit={createPress} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                                        <h4 className="font-bold text-gray-800 border-b border-gray-100 pb-3 mb-6">Press Record Details</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">Media Outlet Name</label>
                                                <input type="text" required value={pressForm.outlet} onChange={e => setPressForm({...pressForm, outlet: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">Article Headline</label>
                                                <input type="text" required value={pressForm.headline} onChange={e => setPressForm({...pressForm, headline: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">Article URL</label>
                                                <input type="url" value={pressForm.url} onChange={e => setPressForm({...pressForm, url: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">Published Date</label>
                                                <input type="text" value={pressForm.date} onChange={e => setPressForm({...pressForm, date: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                            </div>
                                            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div>
                                                    <label className="block text-sm font-bold text-gray-700 mb-2">Border Tag & Color Options</label>
                                                    <select value={pressForm.isCustomTag ? 'Custom' : pressForm.tag} onChange={e => {
                                                        if (e.target.value === 'Custom') setPressForm({...pressForm, isCustomTag: true});
                                                        else {
                                                            const colMap = { 'ICOE': 'border-primary', 'Women': 'border-secondary-container', 'Youth': 'border-blue-500' };
                                                            setPressForm({...pressForm, isCustomTag: false, tag: e.target.value, color: colMap[e.target.value] || 'border-gray-500'});
                                                        }
                                                    }} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none">
                                                        <option value="ICOE">ICOE</option>
                                                        <option value="Women">Women</option>
                                                        <option value="Youth">Youth</option>
                                                        <option value="Custom">-- Custom Tag --</option>
                                                    </select>
                                                </div>
                                                {pressForm.isCustomTag && (
                                                    <div>
                                                        <label className="block text-sm font-bold text-gray-700 mb-2">Custom Tag Name</label>
                                                        <input type="text" required placeholder="Custom Tag" value={pressForm.customTag} onChange={e => setPressForm({...pressForm, customTag: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <div className="mt-8 flex justify-end">
                                            <button type="submit" className="px-6 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary-hover transition-colors shadow-sm">{editingId ? 'Save Changes' : 'Publish Press Record'}</button>
                                        </div>
                                    </form>
                                )}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {press.length === 0 ? <p className="col-span-full py-8 text-center text-gray-400 font-medium">No press records found.</p> : press.map(p => (
                                        <div key={p._id} className={`group bg-white p-6 rounded-2xl shadow-sm border border-gray-100 border-l-4 ${p.color} relative pr-12`}>
                                            <div className="absolute top-4 right-4 flex gap-1">
                                                <button type="button" onClick={() => openEditForm('press', p)} className="bg-gray-100 hover:bg-blue-500 text-gray-400 hover:text-white w-8 h-8 rounded-full flex items-center justify-center transition-colors">
                                                    <span className="material-symbols-outlined text-[16px]">edit</span>
                                                </button>
                                                <button type="button" onClick={() => deleteRecord('press', p._id)} className="bg-gray-100 hover:bg-red-500 text-gray-400 hover:text-white w-8 h-8 rounded-full flex items-center justify-center transition-colors">
                                                    <span className="material-symbols-outlined text-[16px]">delete</span>
                                                </button>
                                            </div>
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="font-bold text-primary">{p.outlet}</div>
                                                <span className="text-[10px] uppercase font-bold tracking-widest bg-gray-100 px-2 py-1 rounded">{p.tag}</span>
                                            </div>
                                            <h4 className="text-sm font-medium italic text-gray-600 mb-2">"{p.headline}"</h4>
                                            <p className="text-xs text-gray-400">{p.date}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* ---------- LIVE SESSIONS TAB ---------- */}
                {activeTab === 'live_sessions' && (
                    <div className="space-y-6 animate-in fade-in duration-300">
                        <div className="flex justify-between items-center">
                            <h3 className="font-headline font-bold text-2xl text-gray-800">Live Sessions</h3>
                            <button onClick={() => { if (!showLiveSessionForm) setEditingId(null); setShowLiveSessionForm(!showLiveSessionForm); }} className="px-4 py-2 bg-primary text-white rounded-lg font-bold hover:bg-primary-hover flex items-center gap-2 shadow-md transition-all">
                                <span className="material-symbols-outlined text-[18px]">add</span> {showLiveSessionForm ? 'Cancel' : 'Schedule Session'}
                            </button>
                        </div>

                        {showLiveSessionForm && (
                            <form onSubmit={createLiveSession} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                                <h4 className="font-bold text-gray-800 border-b border-gray-100 pb-3 mb-6">Schedule New Live Session</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Title *</label>
                                        <input type="text" required value={liveSessionForm.title} onChange={e => setLiveSessionForm({...liveSessionForm, title: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Meeting Link (URL) *</label>
                                        <input type="url" required value={liveSessionForm.meetingLink} onChange={e => setLiveSessionForm({...liveSessionForm, meetingLink: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Speaker Name</label>
                                        <input type="text" value={liveSessionForm.speaker} onChange={e => setLiveSessionForm({...liveSessionForm, speaker: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">In Collaboration With</label>
                                        <input type="text" value={liveSessionForm.collaboration} onChange={e => setLiveSessionForm({...liveSessionForm, collaboration: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Date</label>
                                        <input type="text" placeholder="e.g. 25 Oct 2026" value={liveSessionForm.date} onChange={e => setLiveSessionForm({...liveSessionForm, date: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Time</label>
                                        <input type="text" placeholder="e.g. 10:00 AM" value={liveSessionForm.time} onChange={e => setLiveSessionForm({...liveSessionForm, time: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Cost (₹) - 0 for Free</label>
                                        <input type="number" min="0" value={liveSessionForm.cost} onChange={e => setLiveSessionForm({...liveSessionForm, cost: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
                                        <textarea rows="3" value={liveSessionForm.description} onChange={e => setLiveSessionForm({...liveSessionForm, description: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none"></textarea>
                                    </div>
                                </div>
                                <div className="mt-8 flex justify-end">
                                    <button type="submit" className="px-6 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors shadow-sm">{editingId ? 'Save Changes' : 'Save Live Session'}</button>
                                </div>
                            </form>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {liveSessions.length === 0 ? (
                                <p className="col-span-full py-8 text-center text-gray-400 font-medium">No live sessions scheduled.</p>
                            ) : (
                                liveSessions.map(session => (
                                    <div key={session._id} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow relative">
                                        <div className="p-6">
                                            <div className="flex justify-between items-start mb-4">
                                                <span className="bg-red-50 text-red-600 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full flex items-center gap-1"><span className="w-1.5 h-1.5 bg-red-600 rounded-full animate-pulse"></span> LIVE</span>
                                                <div className="flex gap-2">
                                                    <button onClick={() => openEditForm('live-session', session)} className="text-gray-300 hover:text-blue-500 transition-colors p-1"><span className="material-symbols-outlined text-[20px]">edit</span></button>
                                                    <button onClick={() => deleteRecord('live-session', session._id)} className="text-gray-300 hover:text-red-500 transition-colors p-1"><span className="material-symbols-outlined text-[20px]">delete</span></button>
                                                </div>
                                            </div>
                                            <h4 className="font-headline font-bold text-xl text-gray-800 mb-2">{session.title}</h4>
                                            <p className="text-sm text-gray-500 mb-4 line-clamp-2">{session.description}</p>
                                            
                                            <div className="space-y-2 text-sm text-gray-600 mb-4">
                                                {session.speaker && <div className="flex items-center gap-2"><span className="material-symbols-outlined text-[16px]">person</span> {session.speaker}</div>}
                                                {session.date && <div className="flex items-center gap-2"><span className="material-symbols-outlined text-[16px]">event</span> {session.date} {session.time}</div>}
                                                {session.collaboration && <div className="flex items-center gap-2 text-primary"><span className="material-symbols-outlined text-[16px]">handshake</span> {session.collaboration}</div>}
                                            </div>

                                            <div className="flex items-center justify-between mt-auto border-t border-gray-100 pt-4">
                                                <div className="font-headline font-bold text-2xl text-gray-800">
                                                    {Number(session.cost) === 0 ? 'Free' : `₹${session.cost}`}
                                                </div>
                                                <a href={session.meetingLink} target="_blank" rel="noreferrer" className="text-sm font-bold text-primary hover:underline">Join Link</a>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                {/* ---------- JOINEES TAB ---------- */}
                {activeTab === 'joinees' && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-visible relative animate-in fade-in duration-300">
                        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white rounded-t-2xl">
                            <h3 className="font-headline font-bold text-lg text-gray-800">Join Requests</h3>
                            <div className="flex bg-gray-100 p-1 rounded-lg">
                                <div className="px-3 py-1 text-xs font-bold bg-white text-primary rounded-md shadow-sm">All ({joinees.length})</div>
                            </div>
                        </div>
                        <div className="overflow-x-auto min-h-[300px]">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 text-gray-500 font-semibold text-xs uppercase tracking-wider">
                                    <tr>
                                        <th className="px-6 py-4 border-b border-gray-200">Name & Purpose</th>
                                        <th className="px-6 py-4 border-b border-gray-200">Contact Details</th>
                                        <th className="px-6 py-4 border-b border-gray-200">Message</th>
                                        <th className="px-6 py-4 border-b border-gray-200">Status</th>
                                        <th className="px-6 py-4 border-b border-gray-200">Date & Time</th>
                                        <th className="px-6 py-4 border-b border-gray-200 text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 bg-white">
                                    {joinees.length === 0 ? (
                                        <tr><td colSpan="6" className="py-12 text-center text-gray-400 font-medium">No join requests found.</td></tr>
                                    ) : (
                                        joinees.map(joinee => {
                                            const jStatus = joinee.status || 'Pending';
                                            let statusColor = 'bg-yellow-100 text-yellow-700'; let dotColor = 'bg-yellow-500';
                                            if (jStatus === 'Contacted') { statusColor = 'bg-blue-100 text-blue-700'; dotColor = 'bg-blue-500'; }
                                            if (jStatus === 'Approved') { statusColor = 'bg-green-100 text-green-700'; dotColor = 'bg-green-500'; }
                                            if (jStatus === 'Rejected') { statusColor = 'bg-red-100 text-red-700'; dotColor = 'bg-red-500'; }

                                            return (
                                                <tr key={joinee._id} className="hover:bg-blue-50/30 transition-colors">
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-lg shrink-0">
                                                                {joinee.name.charAt(0).toUpperCase()}
                                                            </div>
                                                            <div>
                                                                <div className="font-bold text-gray-800">{joinee.name}</div>
                                                                <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                                                    <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider bg-gray-100 px-2 py-0.5 rounded w-fit">Goal: {joinee.purpose}</div>
                                                                    {joinee.declarationAccepted && (
                                                                        <div className="text-[10px] text-green-700 font-bold uppercase tracking-wider bg-green-50 border border-green-200 px-2 py-0.5 rounded w-fit">Declared</div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="text-gray-800 font-medium text-xs break-all">{joinee.email}</div>
                                                        <div className="text-gray-500 text-xs mt-0.5">{joinee.phone}</div>
                                                        <div className="text-gray-500 text-[10px] mt-0.5 truncate max-w-[150px]" title={joinee.address}>{joinee.address}</div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="text-xs text-gray-600 italic line-clamp-3 max-w-[200px]" title={joinee.message}>
                                                            {joinee.message ? `"${joinee.message}"` : '-'}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-widest ${statusColor}`}>
                                                            <div className={`w-1 h-1 rounded-full ${dotColor}`}></div>
                                                            {jStatus}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-gray-500 text-xs whitespace-nowrap">
                                                        {joinee.createdAt ? (
                                                            <div>
                                                                <div className="font-medium text-gray-700">{new Date(joinee.createdAt).toLocaleDateString()}</div>
                                                                <div className="text-[11px] text-gray-400">{new Date(joinee.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                                            </div>
                                                        ) : '-'}
                                                    </td>
                                                    <td className="px-6 py-4 text-center relative pointer-events-auto">
                                                        <button 
                                                            onClick={(e) => { e.stopPropagation(); setActionMenuOpenId(actionMenuOpenId === joinee._id ? null : joinee._id); }}
                                                            className={`p-1.5 rounded-lg transition-colors ${actionMenuOpenId === joinee._id ? 'bg-gray-100 text-primary' : 'text-gray-400 hover:text-primary hover:bg-gray-50'}`}
                                                        >
                                                            <span className="material-symbols-outlined text-[20px]">more_vert</span>
                                                        </button>
                                                        
                                                        {actionMenuOpenId === joinee._id && (
                                                            <div className="absolute right-12 top-8 w-48 bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-100 py-2 z-50 animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
                                                                <div className="px-4 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 border-b border-gray-50 text-left">Update Status</div>
                                                                <button onClick={() => updateJoineeStatus(joinee._id, 'Pending')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 font-medium"><div className="w-2 h-2 rounded-full bg-yellow-500"></div> Pending</button>
                                                                <button onClick={() => updateJoineeStatus(joinee._id, 'Contacted')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 font-medium"><div className="w-2 h-2 rounded-full bg-blue-500"></div> Contacted</button>
                                                                <button onClick={() => updateJoineeStatus(joinee._id, 'Approved')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 font-medium"><div className="w-2 h-2 rounded-full bg-green-500"></div> Approved</button>
                                                                <button onClick={() => updateJoineeStatus(joinee._id, 'Rejected')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 border-b border-gray-50 font-medium"><div className="w-2 h-2 rounded-full bg-red-500"></div> Reject</button>
                                                                <button onClick={() => deleteRecord('joinee', joinee._id)} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 mt-1 font-bold">
                                                                    <span className="material-symbols-outlined text-[16px]">delete</span> Delete Record
                                                                </button>
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* ---------- DMF MEMBERS TAB ---------- */}
                {activeTab === 'dmf_members' && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-visible relative animate-in fade-in duration-300">
                        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white rounded-t-2xl">
                            <h3 className="font-headline font-bold text-lg text-gray-800">DMF Members</h3>
                            <div className="flex bg-gray-100 p-1 rounded-lg">
                                <div className="px-3 py-1 text-xs font-bold bg-white text-primary rounded-md shadow-sm">All ({dmfMembers.length})</div>
                            </div>
                        </div>
                        <div className="overflow-x-auto min-h-[300px]">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 text-gray-500 font-semibold text-xs uppercase tracking-wider">
                                    <tr>
                                        <th className="px-6 py-4 border-b border-gray-200">Name & Occupation</th>
                                        <th className="px-6 py-4 border-b border-gray-200">Contact Details</th>
                                        <th className="px-6 py-4 border-b border-gray-200">Status</th>
                                        <th className="px-6 py-4 border-b border-gray-200">Date & Time</th>
                                        <th className="px-6 py-4 border-b border-gray-200 text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 bg-white">
                                    {dmfMembers.length === 0 ? (
                                        <tr><td colSpan="5" className="py-12 text-center text-gray-400 font-medium">No members found.</td></tr>
                                    ) : (
                                        dmfMembers.map(member => {
                                            const jStatus = member.status || 'Pending';
                                            let statusColor = 'bg-yellow-100 text-yellow-700'; let dotColor = 'bg-yellow-500';
                                            if (jStatus === 'Under Review') { statusColor = 'bg-blue-100 text-blue-700'; dotColor = 'bg-blue-500'; }
                                            if (jStatus === 'Approved') { statusColor = 'bg-green-100 text-green-700'; dotColor = 'bg-green-500'; }
                                            if (jStatus === 'Rejected') { statusColor = 'bg-red-100 text-red-700'; dotColor = 'bg-red-500'; }

                                            return (
                                                <tr key={member._id} className="hover:bg-blue-50/30 transition-colors">
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-lg shrink-0">
                                                                {member.name.charAt(0).toUpperCase()}
                                                            </div>
                                                            <div>
                                                                <div className="font-bold text-gray-800">{member.name}</div>
                                                                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider bg-gray-100 px-2 py-0.5 rounded w-fit mt-1">{member.occupation}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="text-gray-800 font-medium text-xs break-all">{member.email}</div>
                                                        <div className="text-gray-500 text-xs mt-0.5">{member.phone}</div>
                                                        <div className="text-gray-500 text-[10px] mt-0.5 truncate max-w-[150px]" title={member.address}>{member.city}, {member.state}</div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-widest ${statusColor}`}>
                                                            <div className={`w-1 h-1 rounded-full ${dotColor}`}></div>
                                                            {jStatus}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-gray-500 text-xs whitespace-nowrap">{new Date(member.createdAt).toLocaleDateString()}</td>
                                                    <td className="px-6 py-4 text-center relative pointer-events-auto">
                                                        <button 
                                                            onClick={(e) => { e.stopPropagation(); setActionMenuOpenId(actionMenuOpenId === member._id ? null : member._id); }}
                                                            className={`p-1.5 rounded-lg transition-colors ${actionMenuOpenId === member._id ? 'bg-gray-100 text-primary' : 'text-gray-400 hover:text-primary hover:bg-gray-50'}`}
                                                        >
                                                            <span className="material-symbols-outlined text-[20px]">more_vert</span>
                                                        </button>
                                                        
                                                        {actionMenuOpenId === member._id && (
                                                            <div className="absolute right-12 top-8 w-48 bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-100 py-2 z-50 animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
                                                                <div className="px-4 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 border-b border-gray-50 text-left">Update Status</div>
                                                                <button onClick={() => updateDmfMemberStatus(member._id, 'Pending')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 font-medium"><div className="w-2 h-2 rounded-full bg-yellow-500"></div> Pending</button>
                                                                <button onClick={() => updateDmfMemberStatus(member._id, 'Under Review')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 font-medium"><div className="w-2 h-2 rounded-full bg-blue-500"></div> Under Review</button>
                                                                <button onClick={() => updateDmfMemberStatus(member._id, 'Approved')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 font-medium"><div className="w-2 h-2 rounded-full bg-green-500"></div> Approved</button>
                                                                <button onClick={() => updateDmfMemberStatus(member._id, 'Rejected')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 border-b border-gray-50 font-medium"><div className="w-2 h-2 rounded-full bg-red-500"></div> Reject</button>
                                                                <button onClick={() => deleteRecord('dmf-member', member._id)} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 mt-1 font-bold">
                                                                    <span className="material-symbols-outlined text-[16px]">delete</span> Delete Record
                                                                </button>
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* ---------- JOB PLACEMENTS TAB ---------- */}
                {activeTab === 'jobs' && (
                    <div className="space-y-6 animate-in fade-in duration-300">
                        <div className="flex justify-between items-center">
                            <h3 className="font-headline font-bold text-2xl text-gray-800">Job Placements</h3>
                            <button onClick={() => { if (!showJobForm) setEditingId(null); setShowJobForm(!showJobForm); }} className="px-4 py-2 bg-primary text-white rounded-lg font-bold hover:bg-primary-hover flex items-center gap-2 shadow-md transition-all">
                                <span className="material-symbols-outlined text-[18px]">add</span> {showJobForm ? 'Cancel' : 'Post New Job'}
                            </button>
                        </div>

                        {showJobForm && (
                            <form onSubmit={createJob} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                                <h4 className="font-bold text-gray-800 border-b border-gray-100 pb-3 mb-6">{editingId ? 'Edit Job Posting' : 'Create New Job Posting'}</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Job Role / Title</label>
                                        <input type="text" required value={jobForm.jobRole} onChange={e => setJobForm({...jobForm, jobRole: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Company Name</label>
                                        <input type="text" required value={jobForm.companyName} onChange={e => setJobForm({...jobForm, companyName: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Location / Country</label>
                                        <input type="text" required value={jobForm.country} onChange={e => setJobForm({...jobForm, country: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Number of Openings</label>
                                        <input type="number" min="1" required value={jobForm.openings} onChange={e => setJobForm({...jobForm, openings: parseInt(e.target.value) || 1})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Job Description</label>
                                        <textarea rows="4" value={jobForm.description} onChange={e => setJobForm({...jobForm, description: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" placeholder="Requirements, responsibilities, etc."></textarea>
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Application Link (URL)</label>
                                        <input type="text" value={jobForm.jobLink} onChange={e => setJobForm({...jobForm, jobLink: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" placeholder="https://example.com/apply" />
                                    </div>
                                </div>
                                <div className="mt-6 flex justify-end">
                                    <button type="submit" className="px-6 py-2.5 bg-primary hover:bg-primary-hover text-white font-bold rounded-lg shadow-md transition-all active:scale-95">Save Job Posting</button>
                                </div>
                            </form>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {jobs.length === 0 ? (
                                <p className="text-gray-500 col-span-full">No job postings available.</p>
                            ) : (
                                jobs.map(job => (
                                    <div key={job._id} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex flex-col group relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-bl-full -z-10 group-hover:bg-primary/10 transition-colors"></div>
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <h4 className="font-bold text-lg text-gray-800">{job.jobRole}</h4>
                                                <p className="text-sm text-gray-500 font-medium">{job.companyName}</p>
                                            </div>
                                            <span className="bg-secondary-container/20 text-secondary-container text-xs font-bold px-2 py-1 rounded">
                                                {job.country}
                                            </span>
                                        </div>
                                        <div className="text-xs text-gray-400 mb-4 bg-gray-50 w-fit px-2 py-1 rounded border border-gray-100 font-medium">
                                            {job.openings} Openings
                                        </div>
                                        <p className="text-sm text-gray-600 line-clamp-3 mb-6 flex-grow">{job.description || 'No description provided.'}</p>
                                        <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                                            <span className="text-xs text-gray-400">{new Date(job.createdAt).toLocaleDateString()}</span>
                                            <div className="flex gap-2">
                                                <button onClick={() => openEditForm('job', job)} className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-100 transition-colors">
                                                    <span className="material-symbols-outlined text-[16px]">edit</span>
                                                </button>
                                                <button onClick={() => deleteRecord('job', job._id)} className="w-8 h-8 rounded-full bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100 transition-colors">
                                                    <span className="material-symbols-outlined text-[16px]">delete</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                {/* ---------- JOB APPLICATIONS TAB ---------- */}
                {activeTab === 'job-applications' && (
                    <div className="space-y-6 animate-in fade-in duration-300">
                        <div className="flex justify-between items-center">
                            <h3 className="font-headline font-bold text-2xl text-gray-800">Job Applications</h3>
                        </div>

                        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm whitespace-nowrap">
                                    <thead className="bg-gray-50 border-b border-gray-100 text-gray-500 font-bold uppercase tracking-wider">
                                        <tr>
                                            <th className="px-6 py-4">Applicant</th>
                                            <th className="px-6 py-4">Job Role</th>
                                            <th className="px-6 py-4">Contact</th>
                                            <th className="px-6 py-4">Date</th>
                                            <th className="px-6 py-4">Status</th>
                                            <th className="px-6 py-4 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {jobApplications.length === 0 ? (
                                            <tr>
                                                <td colSpan="6" className="px-6 py-8 text-center text-gray-500">No applications found.</td>
                                            </tr>
                                        ) : (
                                            jobApplications.map(app => (
                                                <tr key={app._id} className="hover:bg-gray-50/50 transition-colors">
                                                    <td className="px-6 py-4">
                                                        <div className="font-bold text-gray-800">{app.name}</div>
                                                    </td>
                                                    <td className="px-6 py-4 font-bold text-primary">{app.jobRole}</td>
                                                    <td className="px-6 py-4 text-gray-500">
                                                        <div className="flex items-center gap-1"><span className="material-symbols-outlined text-[14px]">mail</span> {app.email}</div>
                                                        <div className="flex items-center gap-1 mt-1"><span className="material-symbols-outlined text-[14px]">call</span> {app.phone}</div>
                                                    </td>
                                                    <td className="px-6 py-4 text-gray-500">{new Date(app.createdAt).toLocaleDateString()}</td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                                            app.status === 'Pending' ? 'bg-orange-100 text-orange-700' :
                                                            app.status === 'Reviewed' ? 'bg-blue-100 text-blue-700' :
                                                            'bg-red-100 text-red-700'
                                                        }`}>
                                                            {app.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-right relative">
                                                        <button 
                                                            onClick={(e) => { e.stopPropagation(); setActionMenuOpenId(actionMenuOpenId === app._id ? null : app._id); }}
                                                            className={`p-1.5 rounded-lg transition-colors ${actionMenuOpenId === app._id ? 'bg-gray-200 text-gray-800' : 'text-gray-400 hover:bg-gray-100'}`}
                                                        >
                                                            <span className="material-symbols-outlined text-[20px]">more_vert</span>
                                                        </button>
                                                        {actionMenuOpenId === app._id && (
                                                            <div className="absolute right-12 top-8 w-48 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-150" onClick={e => e.stopPropagation()}>
                                                                <div className="px-4 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Update Status</div>
                                                                <button onClick={() => updateJobApplicationStatus(app._id, 'Pending')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-700 font-medium">Mark as Pending</button>
                                                                <button onClick={() => updateJobApplicationStatus(app._id, 'Reviewed')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 font-medium">Mark as Reviewed</button>
                                                                <button onClick={() => updateJobApplicationStatus(app._id, 'Rejected')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-red-700 font-medium">Mark as Rejected</button>
                                                                <div className="h-px bg-gray-100 my-1"></div>
                                                                <button onClick={() => deleteRecord('job-application', app._id)} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 mt-1 font-bold">
                                                                    <span className="material-symbols-outlined text-[16px]">delete</span> Delete Record
                                                                </button>
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* ---------- PARTNER REQUESTS TAB ---------- */}
                {activeTab === 'partner-requests' && (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-6">
                                <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center">
                                    <span className="material-symbols-outlined text-3xl">handshake</span>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Total Requests</p>
                                    <h3 className="text-3xl font-headline font-bold text-gray-800">{partnerRequests.length}</h3>
                                </div>
                            </div>
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-6">
                                <div className="w-16 h-16 rounded-2xl bg-yellow-50 text-yellow-500 flex items-center justify-center">
                                    <span className="material-symbols-outlined text-3xl">pending_actions</span>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Pending Review</p>
                                    <h3 className="text-3xl font-headline font-bold text-gray-800">{partnerRequests.filter(p => p.status === 'Pending').length}</h3>
                                </div>
                            </div>
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-6">
                                <div className="w-16 h-16 rounded-2xl bg-green-50 text-green-500 flex items-center justify-center">
                                    <span className="material-symbols-outlined text-3xl">verified</span>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Approved</p>
                                    <h3 className="text-3xl font-headline font-bold text-gray-800">{partnerRequests.filter(p => p.status === 'Approved').length}</h3>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-visible relative">
                            <div className="px-6 py-5 border-b border-gray-100">
                                <h3 className="font-headline font-bold text-lg text-gray-800">Partnership Requests</h3>
                                <p className="text-xs text-gray-400 mt-1">All submissions from the Become a Partner page</p>
                            </div>
                            <div className="overflow-x-auto min-h-[300px]">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-gray-50 text-gray-500 font-semibold text-xs uppercase tracking-wider">
                                        <tr>
                                            <th className="px-6 py-4 border-b border-gray-200">Organization</th>
                                            <th className="px-6 py-4 border-b border-gray-200">Contact</th>
                                            <th className="px-6 py-4 border-b border-gray-200">Project Title</th>
                                            <th className="px-6 py-4 border-b border-gray-200">Partnership Type</th>
                                            <th className="px-6 py-4 border-b border-gray-200">Country</th>
                                            <th className="px-6 py-4 border-b border-gray-200">Proposal</th>
                                            <th className="px-6 py-4 border-b border-gray-200">Status</th>
                                            <th className="px-6 py-4 border-b border-gray-200">Date</th>
                                            <th className="px-6 py-4 border-b border-gray-200 text-center">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 bg-white">
                                        {partnerRequests.length === 0 ? (
                                            <tr><td colSpan="8" className="py-12 text-center text-gray-400 font-medium">No partner requests yet.</td></tr>
                                        ) : (
                                            partnerRequests.map(partner => {
                                                const pStatus = partner.status || 'Pending';
                                                let statusColor = 'bg-yellow-100 text-yellow-700';
                                                if (pStatus === 'Approved') statusColor = 'bg-green-100 text-green-700';
                                                if (pStatus === 'Rejected') statusColor = 'bg-red-100 text-red-700';
                                                if (pStatus === 'Under Review') statusColor = 'bg-blue-100 text-blue-700';
                                                return (
                                                    <tr key={partner._id} className="hover:bg-blue-50/30 transition-colors">
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-lg shrink-0">
                                                                    {(partner.organizationName || 'O').charAt(0).toUpperCase()}
                                                                </div>
                                                                <div>
                                                                    <div className="font-bold text-gray-800">{partner.organizationName}</div>
                                                                    <div className="text-xs text-gray-400">{partner.website || '—'}</div>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <div className="font-semibold text-gray-700">{partner.contactName}</div>
                                                            <div className="text-xs text-gray-400">{partner.email}</div>
                                                            <div className="text-xs text-gray-400">{partner.phone}</div>
                                                        </td>
                                                        <td className="px-6 py-4 max-w-[200px]">
                                                            <div className="font-semibold text-gray-800 truncate">{partner.projectTitle}</div>
                                                            <div className="text-xs text-gray-400 line-clamp-2">{partner.purposeOfPartnership}</div>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <span className="text-xs bg-primary/10 text-primary font-semibold px-3 py-1 rounded-full whitespace-nowrap">{partner.partnershipType}</span>
                                                        </td>
                                                        <td className="px-6 py-4 text-gray-600 text-sm">{partner.country}</td>
                                                        <td className="px-6 py-4">
                                                            {partner.pdfFile ? (
                                                                <a 
                                                                    href={`${API_URL}${partner.pdfFile}`} 
                                                                    target="_blank" 
                                                                    rel="noopener noreferrer"
                                                                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold hover:bg-blue-100 transition-colors"
                                                                >
                                                                    <span className="material-symbols-outlined text-[16px]">description</span> View PDF
                                                                </a>
                                                            ) : (
                                                                <span className="text-xs text-gray-400 font-medium">No File</span>
                                                            )}
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${statusColor}`}>{pStatus}</span>
                                                        </td>
                                                        <td className="px-6 py-4 text-xs text-gray-400 whitespace-nowrap">{new Date(partner.createdAt).toLocaleDateString()}</td>
                                                        <td className="px-6 py-4 text-right relative">
                                                            <button onClick={(e) => { e.stopPropagation(); setActionMenuOpenId(actionMenuOpenId === partner._id ? null : partner._id); }} className={`p-1.5 rounded-lg transition-colors ${actionMenuOpenId === partner._id ? 'bg-gray-200 text-gray-800' : 'text-gray-400 hover:bg-gray-100'}`}>
                                                                <span className="material-symbols-outlined text-[20px]">more_vert</span>
                                                            </button>
                                                            {actionMenuOpenId === partner._id && (
                                                                <div className="absolute right-12 top-8 w-52 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-150" onClick={e => e.stopPropagation()}>
                                                                    <div className="px-4 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Actions</div>
                                                                    <button onClick={() => { setSelectedPartnerDetails(partner); setActionMenuOpenId(null); }} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary font-medium flex items-center gap-2">
                                                                        <span className="material-symbols-outlined text-[18px]">visibility</span> View Full Details
                                                                    </button>
                                                                    <div className="h-px bg-gray-100 my-1"></div>
                                                                    <div className="px-4 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 mt-1">Update Status</div>
                                                                    <button onClick={() => updatePartnerRequestStatus(partner._id, 'Pending')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-yellow-50 hover:text-yellow-700 font-medium">Mark as Pending</button>
                                                                    <button onClick={() => updatePartnerRequestStatus(partner._id, 'Under Review')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 font-medium">Mark as Under Review</button>
                                                                    <button onClick={() => updatePartnerRequestStatus(partner._id, 'Approved')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 font-medium">Mark as Approved</button>
                                                                    <button onClick={() => updatePartnerRequestStatus(partner._id, 'Rejected')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-red-700 font-medium">Mark as Rejected</button>
                                                                    <div className="h-px bg-gray-100 my-1"></div>
                                                                    <button onClick={() => deleteRecord('partner-request', partner._id)} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 mt-1 font-bold">
                                                                        <span className="material-symbols-outlined text-[16px]">delete</span> Delete Record
                                                                    </button>
                                                                </div>
                                                            )}
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}

            </div>
            )}

            {/* SLOT BOOKINGS TAB */}
            {activeTab === 'slot-bookings' && (
            <div className="animate-in fade-in zoom-in-95 duration-300">
                {slotBookings.length === 0 ? (
                    <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
                        <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mx-auto mb-4">
                            <span className="material-symbols-outlined text-4xl text-primary/40">event_busy</span>
                        </div>
                        <h3 className="text-xl font-bold text-gray-800">No Bookings Found</h3>
                        <p className="text-gray-500 mt-2">There are currently no slot booking requests.</p>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                            <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0"><span className="material-symbols-outlined">calendar_today</span></div>
                                <div><p className="text-xs font-bold text-gray-400 uppercase">Total Bookings</p><p className="text-2xl font-bold text-gray-800 leading-none mt-1">{slotBookings.length}</p></div>
                            </div>
                            <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center shrink-0"><span className="material-symbols-outlined">event_available</span></div>
                                <div><p className="text-xs font-bold text-gray-400 uppercase">Confirmed</p><p className="text-2xl font-bold text-gray-800 leading-none mt-1">{slotBookings.filter(b => b.status === 'Confirmed').length}</p></div>
                            </div>
                            <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-yellow-50 text-yellow-600 flex items-center justify-center shrink-0"><span className="material-symbols-outlined">pending_actions</span></div>
                                <div><p className="text-xs font-bold text-gray-400 uppercase">Pending Review</p><p className="text-2xl font-bold text-gray-800 leading-none mt-1">{slotBookings.filter(b => b.status === 'Booked').length}</p></div>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                            <div className="overflow-x-auto min-h-[300px]">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-gray-50 text-gray-500 font-semibold text-xs uppercase tracking-wider">
                                        <tr>
                                            <th className="px-6 py-4 border-b border-gray-200">Visitor Info</th>
                                            <th className="px-6 py-4 border-b border-gray-200">Date & Time</th>
                                            <th className="px-6 py-4 border-b border-gray-200">Purpose</th>
                                            <th className="px-6 py-4 border-b border-gray-200">Message</th>
                                            <th className="px-6 py-4 border-b border-gray-200">Status</th>
                                            <th className="px-6 py-4 border-b border-gray-200">Applied On</th>
                                            <th className="px-6 py-4 border-b border-gray-200 text-center">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {slotBookings.map((booking) => {
                                            const statusColor = 
                                                booking.status === 'Confirmed' ? 'bg-green-50 text-green-700' :
                                                booking.status === 'Completed' ? 'bg-blue-50 text-blue-700' :
                                                booking.status === 'Cancelled' ? 'bg-red-50 text-red-700' :
                                                'bg-yellow-50 text-yellow-700';

                                            return (
                                                <tr key={booking._id} className="hover:bg-gray-50/50 transition-colors group">
                                                    <td className="px-6 py-4">
                                                        <div className="font-bold text-gray-800">{booking.name}</div>
                                                        <div className="text-xs text-gray-400">{booking.email}</div>
                                                        <div className="text-xs text-gray-400">{booking.phone}</div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="font-semibold text-gray-800 flex items-center gap-1.5"><span className="material-symbols-outlined text-[16px] text-primary">calendar_month</span> {booking.date}</div>
                                                        <div className="text-xs text-gray-500 mt-1 flex items-center gap-1.5"><span className="material-symbols-outlined text-[16px]">schedule</span> {booking.timeSlot}</div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className="text-xs bg-primary/10 text-primary font-semibold px-3 py-1 rounded-full whitespace-nowrap">{booking.purpose}</span>
                                                    </td>
                                                    <td className="px-6 py-4 max-w-[200px]">
                                                        <div className="text-xs text-gray-600 line-clamp-3">{booking.message || '—'}</div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${statusColor}`}>{booking.status}</span>
                                                    </td>
                                                    <td className="px-6 py-4 text-xs text-gray-400 whitespace-nowrap">{new Date(booking.createdAt).toLocaleDateString()}</td>
                                                    <td className="px-6 py-4 text-right relative">
                                                        <button onClick={(e) => { e.stopPropagation(); setActionMenuOpenId(actionMenuOpenId === booking._id ? null : booking._id); }} className={`p-1.5 rounded-lg transition-colors ${actionMenuOpenId === booking._id ? 'bg-gray-200 text-gray-800' : 'text-gray-400 hover:bg-gray-100'}`}>
                                                            <span className="material-symbols-outlined text-[20px]">more_vert</span>
                                                        </button>
                                                        {actionMenuOpenId === booking._id && (
                                                            <div className="absolute right-12 top-8 w-52 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-150" onClick={e => e.stopPropagation()}>
                                                                <div className="px-4 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Update Status</div>
                                                                <button onClick={() => updateSlotBookingStatus(booking._id, 'Booked')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-yellow-50 hover:text-yellow-700 font-medium">Mark as Booked</button>
                                                                <button onClick={() => updateSlotBookingStatus(booking._id, 'Confirmed')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 font-medium">Mark as Confirmed</button>
                                                                <button onClick={() => updateSlotBookingStatus(booking._id, 'Completed')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 font-medium">Mark as Completed</button>
                                                                <button onClick={() => updateSlotBookingStatus(booking._id, 'Cancelled')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-red-700 font-medium">Mark as Cancelled</button>
                                                                <div className="h-px bg-gray-100 my-1"></div>
                                                                <button onClick={() => deleteRecord('slot-booking', booking._id)} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 mt-1 font-bold">
                                                                    <span className="material-symbols-outlined text-[16px]">delete</span> Delete Record
                                                                </button>
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}
            </div>
            )}

                {/* ---------- PROJECTS TAB ---------- */}
                
      {activeTab === 'csr_partners' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/80 border-b border-gray-100">
                    <th className="p-4 font-semibold text-gray-600 text-sm">Partner Type</th>
                    <th className="p-4 font-semibold text-gray-600 text-sm">Name</th>
                    <th className="p-4 font-semibold text-gray-600 text-sm">Email</th>
                    <th className="p-4 font-semibold text-gray-600 text-sm">Status</th>
                    <th className="p-4 font-semibold text-gray-600 text-sm">Submitted</th>
                    <th className="p-4 font-semibold text-gray-600 text-sm">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {csrPartners.map((partner) => (
                    <tr key={partner._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4 text-sm font-medium text-gray-800 capitalize">{partner.type}</td>
                      <td className="p-4 text-sm text-gray-600">{partner.type === 'corporate' ? partner.companyName : partner.ngoName}</td>
                      <td className="p-4 text-sm text-gray-600">{partner.type === 'corporate' ? partner.contactEmail : partner.email}</td>
                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${partner.status === 'approved' ? 'bg-green-100 text-green-700' : partner.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                          {partner.status || 'pending'}
                        </span>
                      </td>
                      <td className="p-4 text-sm text-gray-500">{new Date(partner.createdAt).toLocaleDateString()}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => setSelectedCsrPartnerDetails(partner)} className="p-1.5 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors" title="View Details">
                            <span className="material-symbols-outlined text-[20px]">visibility</span>
                          </button>
                          <button onClick={() => handleUpdateStatus(partner._id, 'approved', 'csr_partner')} className="p-1.5 hover:bg-green-50 text-green-600 rounded-lg transition-colors" title="Approve">
                            <span className="material-symbols-outlined text-[20px]">check_circle</span>
                          </button>
                          <button onClick={() => handleUpdateStatus(partner._id, 'rejected', 'csr_partner')} className="p-1.5 hover:bg-red-50 text-red-600 rounded-lg transition-colors" title="Reject">
                            <span className="material-symbols-outlined text-[20px]">cancel</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {csrPartners.length === 0 && !loading && (
                    <tr><td colSpan="6" className="p-8 text-center text-gray-500">No CSR partners found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      {activeTab === 'projects' && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-visible relative">
                        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white rounded-t-2xl">
                            <h3 className="font-headline font-bold text-lg text-gray-800">Project Pitches</h3>
                        </div>
                        <div className="overflow-x-auto min-h-[300px]">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 text-gray-500 font-semibold text-xs uppercase tracking-wider">
                                    <tr>
                                        <th className="px-6 py-4 border-b border-gray-200">Project Info</th>
                                        <th className="px-6 py-4 border-b border-gray-200">Sector & Zone</th>
                                        <th className="px-6 py-4 border-b border-gray-200">Funding Goal</th>
                                        <th className="px-6 py-4 border-b border-gray-200">Status</th>
                                        <th className="px-6 py-4 border-b border-gray-200 text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 bg-white">
                                    {projects.length === 0 ? (
                                        <tr><td colSpan="5" className="py-12 text-center text-gray-400 font-medium">No projects found.</td></tr>
                                    ) : (
                                        projects.map(project => {
                                            const status = project.status || 'Pending';
                                            let statusColor = 'bg-yellow-100 text-yellow-700';
                                            if (status === 'Approved') statusColor = 'bg-green-100 text-green-700';
                                            if (status === 'Rejected') statusColor = 'bg-red-100 text-red-700';
                                            return (
                                                <tr key={project._id} className="hover:bg-gray-50 transition-colors">
                                                    <td className="px-6 py-4">
                                                        <div className="font-bold text-gray-800 mb-1">{project.title}</div>
                                                        <div className="text-xs text-gray-500">{project.organization}</div>
                                                        {project.pitchDeck && (
                                                            <a href={`${API_URL}${project.pitchDeck}`} target="_blank" rel="noreferrer" className="text-[10px] text-primary hover:underline mt-1 inline-block font-bold uppercase tracking-wider">
                                                                View Pitch Deck
                                                            </a>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="text-sm font-medium text-gray-700">{project.category}</div>
                                                        <div className="text-xs text-gray-500 mt-1">{project.zone || 'Various Zones'}</div>
                                                    </td>
                                                    <td className="px-6 py-4 font-bold text-gray-800">
                                                        ₹{project.fundingGoal?.toLocaleString()}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-widest ${statusColor}`}>
                                                            {status}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-center relative pointer-events-auto">
                                                        <button 
                                                            onClick={(e) => { e.stopPropagation(); setActionMenuOpenId(actionMenuOpenId === project._id ? null : project._id); }}
                                                            className={`p-1.5 rounded-lg transition-colors ${actionMenuOpenId === project._id ? 'bg-gray-100 text-primary' : 'text-gray-400 hover:text-primary hover:bg-gray-50'}`}
                                                        >
                                                            <span className="material-symbols-outlined text-[20px]">more_vert</span>
                                                        </button>
                                                        {actionMenuOpenId === project._id && (
                                                            <div className="absolute right-12 top-8 w-48 bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-100 py-2 z-50 animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
                                                                <button onClick={() => updateProjectStatus(project._id, 'Pending')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 font-medium">Pending</button>
                                                                <button onClick={() => updateProjectStatus(project._id, 'Approved')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 font-medium">Approve</button>
                                                                <button onClick={() => updateProjectStatus(project._id, 'Rejected')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 border-b border-gray-50 font-medium">Reject</button>
                                                                <button onClick={() => deleteRecord('project', project._id)} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 mt-1 font-bold">
                                                                    <span className="material-symbols-outlined text-[16px]">delete</span> Delete Record
                                                                </button>
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

            {/* CUSTOM CONFIRMATION MODAL */}
            {itemToDelete && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl p-6 max-w-sm w-full text-center shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <span className="material-symbols-outlined text-3xl">delete_forever</span>
                        </div>
                        <h3 className="text-xl font-bold text-gray-800 mb-2">Confirm Deletion</h3>
                        <p className="text-gray-500 mb-6">Are you sure you want to delete this {itemToDelete.type.replace('-', ' ')}? This action cannot be undone.</p>
                        <div className="flex gap-3">
                            <button onClick={() => setItemToDelete(null)} className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-colors">Cancel</button>
                            <button onClick={confirmDeleteAction} className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors shadow-md">Delete Record</button>
                        </div>
                    </div>
                </div>
            )}

            {/* PARTNER DETAILS MODAL */}
            {selectedPartnerDetails && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedPartnerDetails(null)}>
                    <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
                        <div className="sticky top-0 bg-white px-6 py-4 border-b border-gray-100 flex items-center justify-between z-10">
                            <div>
                                <h3 className="text-xl font-headline font-bold text-gray-800">Partnership Details</h3>
                                <p className="text-sm text-gray-500 mt-1">{selectedPartnerDetails.organizationName}</p>
                            </div>
                            <button onClick={() => setSelectedPartnerDetails(null)} className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-colors">
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        </div>
                        <div className="p-6 space-y-8">
                            {/* Project Section */}
                            <div>
                                <h4 className="text-sm font-bold text-primary uppercase tracking-wider mb-4 pb-2 border-b border-gray-100">Project Information</h4>
                                <div className="space-y-4">
                                    <div>
                                        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Project Title</p>
                                        <p className="text-gray-800 font-medium">{selectedPartnerDetails.projectTitle}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Project Description</p>
                                        <p className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">{selectedPartnerDetails.projectDescription}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Assessment & Solution Section */}
                            <div>
                                <h4 className="text-sm font-bold text-green-700 uppercase tracking-wider mb-4 pb-2 border-b border-gray-100">Assessment & Solution</h4>
                                <div className="space-y-4">
                                    <div>
                                        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Lead Assessment</p>
                                        <p className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">{selectedPartnerDetails.leadAssessment}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Proposed Solution</p>
                                        <p className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">{selectedPartnerDetails.proposedSolution}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Purpose Section */}
                            <div>
                                <h4 className="text-sm font-bold text-blue-700 uppercase tracking-wider mb-4 pb-2 border-b border-gray-100">Partnership Purpose</h4>
                                <div className="space-y-4">
                                    <div>
                                        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Purpose of Partnership</p>
                                        <p className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">{selectedPartnerDetails.purposeOfPartnership}</p>
                                    </div>
                                    {selectedPartnerDetails.pdfFile && (
                                        <div className="pt-2">
                                            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-2">Proposal Document</p>
                                            <a 
                                                href={`${API_URL}${selectedPartnerDetails.pdfFile}`} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-50 text-blue-600 rounded-xl font-bold hover:bg-blue-100 transition-colors border border-blue-100"
                                            >
                                                <span className="material-symbols-outlined text-[20px]">description</span> View Proposal PDF
                                            </a>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        
            {/* CSR PARTNER DETAILS MODAL */}
            {selectedCsrPartnerDetails && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white rounded-t-2xl z-10">
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">
                                    {selectedCsrPartnerDetails.type === 'corporate' ? selectedCsrPartnerDetails.companyName : selectedCsrPartnerDetails.ngoName}
                                </h2>
                                <p className="text-sm text-gray-500 mt-1 capitalize">{selectedCsrPartnerDetails.type} Partner Details</p>
                            </div>
                            <button onClick={() => setSelectedCsrPartnerDetails(null)} className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors">
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        </div>
                        <div className="p-6 overflow-y-auto">
                            <div className="space-y-6">
                                {selectedCsrPartnerDetails.type === 'corporate' ? (
                                    <>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Contact Name</p>
                                                <p className="text-gray-800 font-medium">{selectedCsrPartnerDetails.contactName}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Contact Email</p>
                                                <p className="text-gray-800 font-medium">{selectedCsrPartnerDetails.contactEmail}</p>
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Budget Range</p>
                                            <p className="text-gray-800 font-medium">{selectedCsrPartnerDetails.budgetRange}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Focus Sectors</p>
                                            <p className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">{selectedCsrPartnerDetails.focusSectors?.join(', ')}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Target Geographies</p>
                                            <p className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">{selectedCsrPartnerDetails.geographies}</p>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Contact Person</p>
                                                <p className="text-gray-800 font-medium">{selectedCsrPartnerDetails.contactPerson}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Registration Number</p>
                                                <p className="text-gray-800 font-medium">{selectedCsrPartnerDetails.registrationNumber}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Years of Operation</p>
                                                <p className="text-gray-800 font-medium">{selectedCsrPartnerDetails.yearsOfOperation}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Regions</p>
                                                <p className="text-gray-800 font-medium">{selectedCsrPartnerDetails.regions}</p>
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Core Sectors</p>
                                            <p className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">{selectedCsrPartnerDetails.coreSectors}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Past Impact</p>
                                            <p className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">{selectedCsrPartnerDetails.pastImpact}</p>
                                        </div>
                                    </>
                                )}
                                {selectedCsrPartnerDetails.supportingDocument && (
                                    <div className="pt-2">
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Supporting Document</p>
                                        <a 
                                            href={`${API_URL}${selectedCsrPartnerDetails.supportingDocument}`} 
                                            target="_blank" rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 px-4 py-2 bg-[#000080]/5 text-[#000080] rounded-xl font-medium hover:bg-[#000080]/10 transition-colors"
                                        >
                                            <span className="material-symbols-outlined text-[20px]">description</span>
                                            View Document
                                        </a>
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="p-6 border-t border-gray-100 bg-gray-50 rounded-b-2xl flex justify-end gap-3 shrink-0">
                            <button onClick={() => setSelectedCsrPartnerDetails(null)} className="px-5 py-2.5 rounded-xl font-bold text-gray-600 hover:bg-gray-200 transition-colors">
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ADMISSION DETAILS MODAL */}
            {selectedAdmissionDetails && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[70] flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white rounded-t-2xl z-10">
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">
                                    {selectedAdmissionDetails.fullName || (selectedAdmissionDetails.firstName ? `${selectedAdmissionDetails.firstName} ${selectedAdmissionDetails.lastName}` : (selectedAdmissionDetails.studentName || 'Unknown'))}
                                </h2>
                                <p className="text-sm text-gray-500 mt-1 capitalize">Admission Details</p>
                            </div>
                            <button onClick={() => setSelectedAdmissionDetails(null)} className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors">
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        </div>
                        <div className="p-6 overflow-y-auto">
                            <div className="space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Email</p>
                                        <p className="text-gray-800 font-medium">{selectedAdmissionDetails.email || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Contact Number</p>
                                        <p className="text-gray-800 font-medium">{selectedAdmissionDetails.mobileCountryCode || ''} {selectedAdmissionDetails.contactNumber || selectedAdmissionDetails.phone || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Date of Birth / Age</p>
                                        <p className="text-gray-800 font-medium">
                                            {selectedAdmissionDetails.dateOfBirth ? new Date(selectedAdmissionDetails.dateOfBirth).toLocaleDateString() : 'N/A'} 
                                            {selectedAdmissionDetails.age ? ` (${selectedAdmissionDetails.age} yrs)` : ''}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Gender</p>
                                        <p className="text-gray-800 font-medium capitalize">{selectedAdmissionDetails.gender || 'N/A'}</p>
                                    </div>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Address</p>
                                    <p className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">{selectedAdmissionDetails.address || 'N/A'}</p>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Parent Name</p>
                                        <p className="text-gray-800 font-medium">{selectedAdmissionDetails.parentName || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Parent Contact</p>
                                        <p className="text-gray-800 font-medium">{selectedAdmissionDetails.parentCountryCode || ''} {selectedAdmissionDetails.parentContactNumber || 'N/A'}</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Course Category</p>
                                        <p className="text-gray-800 font-medium">{selectedAdmissionDetails.courseCategory || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Sub Course</p>
                                        <p className="text-gray-800 font-medium">{selectedAdmissionDetails.subCourse || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Status</p>
                                        <p className="text-gray-800 font-medium">{selectedAdmissionDetails.status || 'Pending'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Applied On</p>
                                        <p className="text-gray-800 font-medium">{new Date(selectedAdmissionDetails.createdAt).toLocaleString()}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="p-6 border-t border-gray-100 bg-gray-50 rounded-b-2xl flex justify-end gap-3 shrink-0">
                            <button onClick={() => setSelectedAdmissionDetails(null)} className="px-5 py-2.5 rounded-xl font-bold text-gray-600 hover:bg-gray-200 transition-colors">
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </main>
      </div>

    </div>
    </SocketProvider>
    </ErrorBoundary>
  );
};

export default Admin;
