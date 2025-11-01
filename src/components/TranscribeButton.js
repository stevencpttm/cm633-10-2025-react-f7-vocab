import { useState, useRef, useEffect } from "react";

function TranscribeButton({ onResult }) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioChunks, setAudioChunks] = useState([]);
  const mediaRecorderRef = useRef(null);
  const startTimeRef = useRef(0);
  const holdTimeoutRef = useRef(null);

  useEffect(() => {
    if (!isRecording && audioChunks.length > 0) {
      console.log("should call deepgram api");
      handleRecordingComplete();
    }
  }, [isRecording, audioChunks]);

  const handleRecordingComplete = async () => {
    if (audioChunks.length === 0) return;

    const audioBlob = new Blob(audioChunks, { type: "audio/webm" });
    const buffer = await audioBlob.arrayBuffer();

    console.log(buffer);

    // Create payload for deepgram
    const payload = {
      audio: buffer,
      mimetype: "audio/webm",
      duration: (Date.now() - startTimeRef.current) / 1000,
    };

    try {
      const response = await fetch(
        "https://api.deepgram.com/v1/listen?model=nova-3",
        {
          method: "post",
          headers: {
            "Content-Type": payload.mimetype,
            Authorization: `Token ${process.env.REACT_APP_DEEPGRAM_API_KEY}`,
          },
          body: payload.audio,
        }
      );

      const data = await response.json();

      const transcription =
        data?.results?.channels[0]?.alternatives[0]?.transcript;

      if (typeof onResult === "function") {
        onResult(transcription);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      setAudioChunks([]);

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          setAudioChunks((prev) => {
            return [...prev, event.data];
          });

          console.log(event.data);
        }
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      startTimeRef.current = Date.now();
    } catch (err) {
      console.error("Error accessing microphone", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream
        .getTracks()
        .forEach((track) => track.stop());
      setIsRecording(false);
    }
  };

  const handleTouchStart = (e) => {
    // e.preventDefault();
    handlePress();
  };

  const handleTouchEnd = (e) => {
    // e.preventDefault();
    handleRelease();
  };

  const handlePress = () => {
    startRecording();
  };

  const handleRelease = () => {
    stopRecording();
  };

  return (
    <button
      onMouseDown={handlePress}
      onMouseUp={handleRelease}
      onMouseLeave={handleRelease}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onContextMenu={(e) => e.preventDefault()}
      style={{
        padding: "12px 30px",
        fontSize: "18px",
        backgroundColor: isRecording ? "#ff6b6b" : "#007aff",
        color: "white",
        border: "none",
        borderRadius: "9999px",
      }}
    >
      {isRecording ? "Recording..." : "Hold to Record"}
    </button>
  );
}

export default TranscribeButton;
