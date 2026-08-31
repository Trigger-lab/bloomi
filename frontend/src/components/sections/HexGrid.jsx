// HexGrid Component — 3 on Top, 2 Below Honeycomb Layout
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './HexGrid.css';
import robotics from '../../assets/robotics.jpg';
import entrepreneurship from '../../assets/entrepreneurship.jpg';
import ai from '../../assets/artificial.jpg';
import python from '../../assets/one.jpg';
import webdev from '../../assets/Web.jpg';

const TOP_COURSES = [
  {
    id: 1,
    img: robotics,
    title: 'Robotics Fundamentals',
    desc: 'Hands-on Arduino & sensor integration with real-world projects.',
    level: 'Beginner',
    levelCls: 'hex-badge--beginner',
    price: '80',
    rating: '4.8',
  },
  {
    id: 2,
    img: entrepreneurship,
    title: 'Entrepreneurship',
    desc: 'Start and scale businesses in the modern digital economy.',
    level: 'Intermediate',
    levelCls: 'hex-badge--intermediate',
    price: '80',
    rating: '4.8',
  },
  {
    id: 5,
    img: webdev,
    title: 'Web Development',
    desc: 'Modern full-stack web apps with React and Node.',
    level: 'Intermediate',
    levelCls: 'hex-badge--intermediate',
    price: '80',
    rating: '4.8',
  },
];

const BOTTOM_COURSES = [
  {
    id: 3,
    img: ai,
    title: 'Artificial Intelligence',
    desc: 'Machine learning, neural nets, and AI applications.',
    level: 'Advanced',
    levelCls: 'hex-badge--advanced',
    price: '80',
    rating: '4.8',
  },
  {
    id: 4,
    img: python,
    title: 'Python Programming',
    desc: 'From Python basics to production-ready projects.',
    level: 'Beginner',
    levelCls: 'hex-badge--beginner',
    price: '80',
    rating: '4.8',
  },
];

const HexItem = ({ course, onEnroll }) => {
  return (
    <div className="hex-card">
      <div className="hex-clip">
        {/* Background Image */}
        <img src={course.img} alt={course.title} className="hex-bg-img" />

        {/* Resting state info (visible before hover) */}
        <div className="hex-idle-overlay">
          <span className={"hex-badge " + course.levelCls}>{course.level}</span>
          <h3 className="hex-idle-title">{course.title}</h3>
        </div>

        {/* Active hover/tap overlay with full details */}
        <div className="hex-hover-overlay">
          <span className={"hex-badge " + course.levelCls}>{course.level}</span>
          <h3 className="hex-title">{course.title}</h3>
          <div className="hex-divider" />
          <p className="hex-desc">{course.desc}</p>

          <div className="hex-meta">
            <span className="hex-rating">
              <span className="hex-star">&#9733;</span> {course.rating}
            </span>
            <span className="hex-dot">·</span>
            <span className="hex-cert">Certificate</span>
          </div>

          <div className="hex-footer">
            <span className="hex-price">${course.price}</span>
            <button
              className="hex-enroll-btn"
              onClick={(e) => {
                e.stopPropagation();
                onEnroll(course);
              }}
            >
              Enroll
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const HexGrid = ({ onEnrollCourse }) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const handleEnroll = (course) => {
    if (onEnrollCourse) {
      onEnrollCourse(course);
    } else {
      if (!isAuthenticated) {
        navigate('/login');
      } else {
        navigate('/courses');
      }
    }
  };

  return (
    <div className="hex-honeycomb-wrapper">
      <div className="hex-honeycomb-inner">
        {/* Row 1: 3 Hexagons on Top */}
        <div className="hex-row hex-row--top">
          {TOP_COURSES.map((course) => (
            <HexItem key={course.id} course={course} onEnroll={handleEnroll} />
          ))}
        </div>

        {/* Row 2: 2 Hexagons Below */}
        <div className="hex-row hex-row--bottom">
          {BOTTOM_COURSES.map((course) => (
            <HexItem key={course.id} course={course} onEnroll={handleEnroll} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default HexGrid;