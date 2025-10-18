import React, { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import axios from "axios";
import "./App.css";

function App() {
  const [festivals, setFestivals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [zoomStatus, setZoomStatus] = useState("ready");
  const [isNavbarOpen, setIsNavbarOpen] = useState(false);
  const [activeMeeting, setActiveMeeting] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [participants, setParticipants] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [showParticipants, setShowParticipants] = useState(true);
  const [showChat, setShowChat] = useState(false);

  const appRef = useRef();
  const cardsRef = useRef([]);
  const titleRef = useRef();
  const subtitleRef = useRef();
  const teamSectionRef = useRef();
  const teamMembersRef = useRef([]);
  const navbarRef = useRef();
  const hamburgerRef = useRef();
  const videoGridRef = useRef();
  const meetingContainerRef = useRef();

  useEffect(() => {
    fetchFestivals();
    initializeDemoParticipants();
  }, []);

  useEffect(() => {
    if (festivals.length > 0 && !loading) {
      animatePage();
    }
  }, [festivals, loading]);

  const fetchFestivals = async () => {
    try {
      console.log("🔄 Fetching festivals from backend...");
      const response = await fetch(
        `${import.meta.env.VITE_BACKEND}/api/festivals`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setFestivals(data);
      setLoading(false);
      setError(null);
      console.log("✅ Successfully loaded festivals:", data);
    } catch (error) {
      console.error("Error fetching festivals:", error);
      setError(
        "Failed to connect to server. Make sure backend is running on port 5002."
      );
      setLoading(false);
    }
  };

  const initializeDemoParticipants = () => {
    const demoParticipants = [
      { id: 1, name: "You", isHost: true, isSpeaking: true, videoOn: true },
      {
        id: 2,
        name: "Sarah Chen",
        isHost: false,
        isSpeaking: false,
        videoOn: true,
      },
      {
        id: 3,
        name: "Marcus Rodriguez",
        isHost: false,
        isSpeaking: true,
        videoOn: true,
      },
      {
        id: 4,
        name: "Priya Patel",
        isHost: false,
        isSpeaking: false,
        videoOn: false,
      },
      {
        id: 5,
        name: "David Kim",
        isHost: false,
        isSpeaking: false,
        videoOn: true,
      },
      {
        id: 6,
        name: "Emma Wilson",
        isHost: false,
        isSpeaking: false,
        videoOn: true,
      },
    ];
    setParticipants(demoParticipants);

    const demoMessages = [
      {
        id: 1,
        sender: "Sarah Chen",
        message: "Hello everyone! 👋",
        time: "10:00 AM",
      },
      {
        id: 2,
        sender: "Marcus Rodriguez",
        message: "Great to be here! The festival looks amazing!",
        time: "10:01 AM",
      },
      {
        id: 3,
        sender: "Priya Patel",
        message: "Can someone explain the schedule?",
        time: "10:02 AM",
      },
    ];
    setChatMessages(demoMessages);
  };

  const joinZoomMeeting = async (festivalName) => {
    setZoomStatus("loading");
    setActiveMeeting(festivalName);

    try {
      console.log(`🎥 Creating Zoom meeting for: ${festivalName}`);

      const res = await axios.post(
        `${import.meta.env.VITE_BACKEND}/api/create-zoom-meeting`,
        {
          topic: `${festivalName} - Virtual Festival`,
          duration: 60,
        },
        {
          timeout: 10000,
        }
      );

      if (res.data && res.data.join_url) {
        console.log("✅ Zoom meeting created successfully:", res.data.join_url);
        setZoomStatus("ready");
        // Instead of opening in new tab, we'll show our custom interface
        simulateMeetingJoin(festivalName);
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (err) {
      console.error("Zoom meeting error:", err);
      setZoomStatus("demo");
      simulateMeetingJoin(festivalName);
    }
  };

  const simulateMeetingJoin = (festivalName) => {
    // Animate meeting container entrance
    if (meetingContainerRef.current) {
      gsap.fromTo(
        meetingContainerRef.current,
        { opacity: 0, scale: 0.8 },
        { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.7)" }
      );
    }

    // Animate video grid
    if (videoGridRef.current) {
      const videos = videoGridRef.current.children;
      gsap.fromTo(
        videos,
        { opacity: 0, y: 50 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, delay: 0.3 }
      );
    }
  };

  const leaveMeeting = () => {
    setActiveMeeting(null);
    setIsMuted(false);
    setIsVideoOn(true);
    setIsScreenSharing(false);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    // Animate button press
    gsap.to(".mute-btn", { scale: 0.9, duration: 0.1, yoyo: true, repeat: 1 });
  };

  const toggleVideo = () => {
    setIsVideoOn(!isVideoOn);
    gsap.to(".video-btn", { scale: 0.9, duration: 0.1, yoyo: true, repeat: 1 });
  };

  const toggleScreenShare = () => {
    setIsScreenSharing(!isScreenSharing);
    gsap.to(".share-btn", { scale: 0.9, duration: 0.1, yoyo: true, repeat: 1 });
  };

  const toggleParticipants = () => {
    setShowParticipants(!showParticipants);
  };

  const toggleChat = () => {
    setShowChat(!showChat);
  };

  const sendMessage = () => {
    if (newMessage.trim()) {
      const message = {
        id: chatMessages.length + 1,
        sender: "You",
        message: newMessage,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setChatMessages([...chatMessages, message]);
      setNewMessage("");
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      sendMessage();
    }
  };

  const getDemoZoomLink = (festivalName) => {
    const demoLinks = {
      Holi: "https://zoom.us/test",
      Navratri: "https://zoom.us/test",
      Diwali: "https://zoom.us/test",
    };
    return demoLinks[festivalName] || "https://zoom.us/test";
  };

  const testZoomConnection = async () => {
    try {
      setZoomStatus("loading");
      const response = await axios.get(
        `${import.meta.env.VITE_BACKEND}/api/zoom-status`
      );
      if (response.data.status === "active") {
        setZoomStatus("ready");
        return true;
      }
    } catch (error) {
      setZoomStatus("demo");
      return false;
    }
  };

  const animatePage = () => {
    // Reset initial states
    gsap.set(appRef.current, { opacity: 0 });
    gsap.set(titleRef.current, { opacity: 0, y: -30 });
    gsap.set(subtitleRef.current, { opacity: 0, y: 20 });
    gsap.set(cardsRef.current, { opacity: 0, y: 40 });
    gsap.set(teamSectionRef.current, { opacity: 0, y: 50 });
    gsap.set(teamMembersRef.current, { opacity: 0, scale: 0.8 });

    // Animate main container
    gsap.to(appRef.current, {
      opacity: 1,
      duration: 0.8,
      ease: "power2.out",
    });

    // Animate title
    gsap.to(titleRef.current, {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: "power3.out",
      delay: 0.3,
    });

    // Animate subtitle
    gsap.to(subtitleRef.current, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: "power2.out",
      delay: 0.6,
    });

    // Stagger animation for festival cards
    gsap.to(cardsRef.current, {
      opacity: 1,
      y: 0,
      duration: 0.6,
      stagger: 0.15,
      ease: "power2.out",
      delay: 0.9,
    });

    // Animate team section
    gsap.to(teamSectionRef.current, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: "power2.out",
      delay: 1.5,
    });

    // Stagger animation for team members
    gsap.to(teamMembersRef.current, {
      opacity: 1,
      scale: 1,
      duration: 0.6,
      stagger: 0.2,
      ease: "back.out(1.7)",
      delay: 1.8,
    });
  };

  const addToRefs = (el) => {
    if (el && !cardsRef.current.includes(el)) {
      cardsRef.current.push(el);
    }
  };

  const addToTeamRefs = (el) => {
    if (el && !teamMembersRef.current.includes(el)) {
      teamMembersRef.current.push(el);
    }
  };

  const handleCardHover = (index) => {
    if (cardsRef.current[index]) {
      gsap.to(cardsRef.current[index], {
        y: -10,
        scale: 1.02,
        duration: 0.3,
        ease: "power2.out",
      });
    }
  };

  const handleCardLeave = (index) => {
    if (cardsRef.current[index]) {
      gsap.to(cardsRef.current[index], {
        y: 0,
        scale: 1,
        duration: 0.3,
        ease: "power2.out",
      });
    }
  };

  const handleTeamMemberHover = (index) => {
    if (teamMembersRef.current[index]) {
      gsap.to(teamMembersRef.current[index], {
        y: -5,
        scale: 1.05,
        duration: 0.3,
        ease: "power2.out",
      });
    }
  };

  const handleTeamMemberLeave = (index) => {
    if (teamMembersRef.current[index]) {
      gsap.to(teamMembersRef.current[index], {
        y: 0,
        scale: 1,
        duration: 0.3,
        ease: "power2.out",
      });
    }
  };

  const openGitHub = (url) => {
    window.open(url, "_blank");
  };

  const openLinkedIn = (url) => {
    window.open(url, "_blank");
  };

  // Navbar functions
  const handleNavbarHover = () => {
    setIsNavbarOpen(true);
    if (navbarRef.current) {
      gsap.to(navbarRef.current, {
        x: 0,
        duration: 0.4,
        ease: "power2.out",
      });
    }
  };

  const handleNavbarLeave = () => {
    setIsNavbarOpen(false);
    if (navbarRef.current) {
      gsap.to(navbarRef.current, {
        x: 300,
        duration: 0.4,
        ease: "power2.out",
      });
    }
  };

  const scrollToSection = (sectionId) => {
    const section = document.getElementById(sectionId);
    if (section) {
      section.scrollIntoView({ behavior: "smooth" });
    }
    handleNavbarLeave();
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <div className="loading-text">Loading Festivals from Backend...</div>
        <div className="loading-subtext">
          Connecting to: {import.meta.env.VITE_BACKEND}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-icon">⚡</div>
        <h2>Connection Error</h2>
        <p>{error}</p>
        <div className="backend-status">
          <p>
            Backend should be running on:{" "}
            <strong>{import.meta.env.VITE_BACKEND}</strong>
          </p>
          <p>
            Check the terminal where you ran `npm run dev` in the Backend
            folder.
          </p>
        </div>
        <button onClick={fetchFestivals} className="retry-btn">
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="App" ref={appRef}>
      {/* Slide Navbar */}
      <div
        className="slide-navbar"
        ref={navbarRef}
        onMouseEnter={handleNavbarHover}
        onMouseLeave={handleNavbarLeave}
      >
        <div className="navbar-header">
          <h3>NAVIGATION</h3>
          <div className="navbar-close" onClick={handleNavbarLeave}>
            ×
          </div>
        </div>

        <div className="navbar-menu">
          <button className="nav-item" onClick={() => scrollToSection("home")}>
            <span className="nav-icon">🏠</span>
            <span className="nav-text">Home</span>
          </button>

          <button className="nav-item" onClick={() => scrollToSection("about")}>
            <span className="nav-icon">👥</span>
            <span className="nav-text"> About</span>
          </button>

          <button className="nav-item" onClick={() => scrollToSection("team")}>
            <span className="nav-icon">ℹ️</span>
            <span className="nav-text">Meet the Team </span>
          </button>
        </div>

        <div className="navbar-footer">
          <p>Virtual Festival Hub</p>
          <small>Team Innovators</small>
        </div>
      </div>

      {/* Hamburger Trigger */}
      <div
        className="hamburger-trigger"
        ref={hamburgerRef}
        onMouseEnter={handleNavbarHover}
      >
        ☰
      </div>

      {/* Zoom Meeting Interface */}
      {activeMeeting && (
        <div className="zoom-meeting-container" ref={meetingContainerRef}>
          <div className="meeting-header">
            <div className="meeting-info">
              <h3>{activeMeeting} - Virtual Festival</h3>
              <span className="meeting-status">🔴 LIVE</span>
            </div>
            <div className="meeting-actions">
              <button className="minimize-btn" onClick={leaveMeeting}>
                −
              </button>
              <button className="maximize-btn">□</button>
              <button className="close-btn" onClick={leaveMeeting}>
                ×
              </button>
            </div>
          </div>

          <div className="meeting-content">
            {/* Video Grid */}
            <div className="video-grid" ref={videoGridRef}>
              {participants.map((participant) => (
                <div
                  key={participant.id}
                  className={`video-tile ${
                    participant.isSpeaking ? "speaking" : ""
                  }`}
                >
                  <div className="video-container">
                    {participant.videoOn ? (
                      <div className="video-feed">
                        <div className="video-placeholder">
                          <div className="user-avatar">
                            {participant.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </div>
                        </div>
                        <div className="video-overlay">
                          <span className="participant-name">
                            {participant.name}
                          </span>
                          {participant.isHost && (
                            <span className="host-badge">Host</span>
                          )}
                          {!isMuted && participant.isSpeaking && (
                            <div className="speaking-indicator">🎤</div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="video-off">
                        <div className="video-off-avatar">
                          {participant.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </div>
                        <span className="participant-name">
                          {participant.name}
                        </span>
                        {participant.isHost && (
                          <span className="host-badge">Host</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Side Panel */}
            <div className="side-panel">
              {/* Participants List */}
              {showParticipants && (
                <div className="participants-panel">
                  <div className="panel-header">
                    <h4>Participants ({participants.length})</h4>
                    <button
                      className="panel-toggle"
                      onClick={toggleParticipants}
                    >
                      −
                    </button>
                  </div>
                  <div className="participants-list">
                    {participants.map((participant) => (
                      <div key={participant.id} className="participant-item">
                        <span className="participant-name">
                          {participant.name}
                        </span>
                        {participant.isHost && (
                          <span className="host-indicator">👑</span>
                        )}
                        {participant.isSpeaking && (
                          <span className="speaking-indicator-small">🎤</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Chat Panel */}
              {showChat && (
                <div className="chat-panel">
                  <div className="panel-header">
                    <h4>Chat</h4>
                    <button className="panel-toggle" onClick={toggleChat}>
                      −
                    </button>
                  </div>
                  <div className="chat-messages">
                    {chatMessages.map((message) => (
                      <div
                        key={message.id}
                        className={`chat-message ${
                          message.sender === "You" ? "own-message" : ""
                        }`}
                      >
                        <div className="message-sender">{message.sender}</div>
                        <div className="message-content">{message.message}</div>
                        <div className="message-time">{message.time}</div>
                      </div>
                    ))}
                  </div>
                  <div className="chat-input-container">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Type a message..."
                      className="chat-input"
                    />
                    <button onClick={sendMessage} className="send-btn">
                      ➤
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Meeting Controls */}
          <div className="meeting-controls">
            <div className="control-group">
              <button
                className={`control-btn mute-btn ${isMuted ? "active" : ""}`}
                onClick={toggleMute}
              >
                {isMuted ? "🎤" : "🎤"}
                <span>{isMuted ? "Unmute" : "Mute"}</span>
              </button>

              <button
                className={`control-btn video-btn ${
                  !isVideoOn ? "active" : ""
                }`}
                onClick={toggleVideo}
              >
                {isVideoOn ? "📹" : "📹"}
                <span>{isVideoOn ? "Stop Video" : "Start Video"}</span>
              </button>

              <button
                className={`control-btn share-btn ${
                  isScreenSharing ? "active" : ""
                }`}
                onClick={toggleScreenShare}
              >
                {isScreenSharing ? "🖥️" : "🖥️"}
                <span>{isScreenSharing ? "Stop Share" : "Share Screen"}</span>
              </button>
            </div>

            <div className="control-group">
              <button
                className={`control-btn participants-btn ${
                  showParticipants ? "active" : ""
                }`}
                onClick={toggleParticipants}
              >
                👥
                <span>Participants</span>
              </button>

              <button
                className={`control-btn chat-btn ${showChat ? "active" : ""}`}
                onClick={toggleChat}
              >
                💬
                <span>Chat</span>
              </button>
            </div>

            <div className="control-group">
              <button className="control-btn record-btn">
                🔴
                <span>Record</span>
              </button>

              <button className="control-btn leave-btn" onClick={leaveMeeting}>
                📞
                <span>Leave</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main App Content */}
      <div className={activeMeeting ? "main-content blurred" : "main-content"}>
        {/* Header with Logo */}
        <header className="main-header" id="home">
          <div className="logo-container">
            <img
              src="Gemini_Generated_Image_8q6yw68q6yw68q6y (1).png"
              alt="Team Innovators Logo"
              className="logo"
            />
            <div className="header-text">
              <h1 className="main-title" ref={titleRef}>
                VIRTUAL FESTIVAL HUB
              </h1>
              <p className="main-subtitle" ref={subtitleRef}>
                Experience cultural celebrations in immersive virtual spaces
              </p>
              <div className="zoom-status-indicator">
                {zoomStatus === "demo" && (
                  <span className="demo-mode">🔧 Zoom Demo Mode</span>
                )}
                {zoomStatus === "loading" && (
                  <span className="loading-mode">⏳ Creating Meeting...</span>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Festivals Container */}
        <div className="festivals-container">
          {festivals.map((festival, index) => (
            <div
              key={festival._id || festival.id}
              ref={addToRefs}
              className="festival-card"
              onMouseEnter={() => handleCardHover(index)}
              onMouseLeave={() => handleCardLeave(index)}
            >
              <div className="festival-content">
                <h2 className="festival-name">{festival.name}</h2>
                <p className="festival-description">{festival.description}</p>

                {festival.date && (
                  <div className="festival-date">
                    {new Date(festival.date).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </div>
                )}

                {festival.extraInfo && (
                  <p className="festival-extra">{festival.extraInfo}</p>
                )}

                <div className="action-buttons">
                  <button
                    onClick={() => joinZoomMeeting(festival.name)}
                    className="btn-zoom"
                    disabled={zoomStatus === "loading"}
                  >
                    {zoomStatus === "loading" ? (
                      <>⏳ CREATING...</>
                    ) : (
                      <>🎥 JOIN LIVE ZOOM</>
                    )}
                  </button>
                  <button className="btn-learn">📚 LEARN MORE</button>
                </div>

                {zoomStatus === "demo" && (
                  <div className="demo-notice">
                    <small>🔧 Using demo Zoom integration</small>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* About Section */}
        <section className="about-section" id="about">
          <div className="about-container">
            <h2 className="about-title">About Virtual Festival Hub</h2>
            <div className="about-content">
              <p className="about-description">
                A virtual festival hub is a centralized online platform that
                replicates the experience of a physical festival. It allows a
                global audience to gather in a digital environment to celebrate,
                learn, and connect. Its core functions include: Live Content:
                Streaming performances, talks, and main stage events.
                Information Center: Providing schedules, artist bios, and
                festival details. Interaction: Enabling live video conferencing,
                text chat, and networking with attendees and speakers. Immersive
                Experience: Offering explorable virtual spaces like exhibition
                halls, lounges, and booths. In essence, it breaks down
                geographical barriers, making a festival accessible to anyone
                with an internet connection.
              </p>
              <div className="about-features">
                <div className="feature">
                  <span className="feature-icon">🎉</span>
                  <h3>Cultural Preservation</h3>
                  <p>Keeping traditional festivals alive in the digital age</p>
                </div>
                <div className="feature">
                  <span className="feature-icon">🌍</span>
                  <h3>Global Access</h3>
                  <p>Join celebrations from anywhere in the world</p>
                </div>
                <div className="feature">
                  <span className="feature-icon">💻</span>
                  <h3>Technology Driven</h3>
                  <p>Using latest tech to create immersive experiences</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Meet the Team Section */}
        <section className="team-section" ref={teamSectionRef} id="team">
          <div className="team-container">
            <h2 className="team-title">Meet the Team</h2>
            <div className="team-name">TEAM INNOVATORS</div>

            <div className="team-members">
              {/* Ayush Sharma */}
              <div
                className="team-member"
                ref={addToTeamRefs}
                onMouseEnter={() => handleTeamMemberHover(0)}
                onMouseLeave={() => handleTeamMemberLeave(0)}
              >
                <div>
                  <p className="apple">Team Lead</p>
                </div>

                <div className="member-photo">
                  <img
                    src="Team Innovators Lead.png"
                    alt="Ayush Sharma"
                    onError={(e) => {
                      e.target.src =
                        "https://via.placeholder.com/150/667eea/ffffff?text=AS";
                    }}
                  />
                </div>
                <h3 className="member-name">AYUSH SHARMA</h3>
                <p className="member-role">Data Analyst</p>
                <p className="member-role">Full Stack Developer</p>
                <p className="member-role">UI/UX Designer</p>

                <p className="member-bio">
                  Driven by a passion for end-to-end product development. As a
                  Full Stack Developer with a foundation in Data Analysis and a
                  sharp eye for UI/UX, I bridge the gap between complex
                  technical challenges and compelling user experiences.
                </p>
                <div className="social-links">
                  <button
                    className="github-btn"
                    onClick={() => openGitHub("https://github.com/xyliophille")}
                  >
                    <span className="github-icon">🐙</span>
                    GitHub
                  </button>
                  <button
                    className="linkedin-btn"
                    onClick={() =>
                      openLinkedIn(
                        "https://www.linkedin.com/in/ayush-sharma-6b8b6b371/"
                      )
                    }
                  >
                    <span className="linkedin-icon">💼</span>
                    LinkedIn
                  </button>
                </div>
              </div>

              {/* Team Member 2 */}
              <div
                className="team-member"
                ref={addToTeamRefs}
                onMouseEnter={() => handleTeamMemberHover(1)}
                onMouseLeave={() => handleTeamMemberLeave(1)}
              >
                <div>
                  <p className="apple">Team Member</p>
                </div>
                <div className="member-photo">
                  <img
                    src="/api/placeholder/150/150"
                    alt="Team Member 2"
                    onError={(e) => {
                      e.target.src =
                        "https://via.placeholder.com/150/764ba2/ffffff?text=TM";
                    }}
                  />
                </div>
                <h3 className="member-name">TEAM MEMBER 2</h3>
                <p className="member-role">Frontend Developer</p>
                <p className="member-bio">
                  Creating beautiful and responsive user interfaces.
                </p>
                <div className="social-links">
                  <button
                    className="github-btn"
                    onClick={() => openGitHub("https://github.com")}
                  >
                    <span className="github-icon">🐙</span>
                    GitHub
                  </button>
                  <button
                    className="linkedin-btn"
                    onClick={() => openLinkedIn("https://linkedin.com")}
                  >
                    <span className="linkedin-icon">💼</span>
                    LinkedIn
                  </button>
                </div>
              </div>

              {/* Team Member 3 */}
              <div
                className="team-member"
                ref={addToTeamRefs}
                onMouseEnter={() => handleTeamMemberHover(2)}
                onMouseLeave={() => handleTeamMemberLeave(2)}
              >
                <div>
                  <p className="apple">Team Member</p>
                </div>
                <div className="member-photo">
                  <img
                    src="/api/placeholder/150/150"
                    alt="Team Member 3"
                    onError={(e) => {
                      e.target.src =
                        "https://via.placeholder.com/150/f093fb/ffffff?text=TM";
                    }}
                  />
                </div>
                <h3 className="member-name">TEAM MEMBER 3</h3>
                <p className="member-role">Backend Developer</p>
                <p className="member-bio">
                  Building robust server-side solutions and APIs.
                </p>
                <div className="social-links">
                  <button
                    className="github-btn"
                    onClick={() => openGitHub("https://github.com")}
                  >
                    <span className="github-icon">🐙</span>
                    GitHub
                  </button>
                  <button
                    className="linkedin-btn"
                    onClick={() => openLinkedIn("https://linkedin.com")}
                  >
                    <span className="linkedin-icon">💼</span>
                    LinkedIn
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default App;
