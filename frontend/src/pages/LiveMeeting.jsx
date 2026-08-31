import { useParams, useNavigate } from 'react-router-dom';
import LiveClassroomModal from '../components/LiveClassroomModal';
import { useAuth } from '../context/AuthContext';

export default function LiveMeeting() {
  const { meetingId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#070b14] flex items-center justify-center">
      <LiveClassroomModal
        courseTitle="BLOOMI Live Interactive Class"
        hostName={user?.full_name || 'Class Participant'}
        meetingId={meetingId || 'bloomi-live-101'}
        onClose={() => navigate('/chat')}
      />
    </div>
  );
}
