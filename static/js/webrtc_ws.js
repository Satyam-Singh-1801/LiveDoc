// static/js/webrtc_ws.js
(function(){
  const pcConfig = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] };
  const WS_URL_BASE = (location.protocol === "https:" ? "wss://" : "ws://") + window.location.host + "/ws/consult/";

  window.WebRTCWS = {
    pc: null,
    localStream: null,
    isCaller: false,
    room: null,
    ws: null,

    start: async function(roomName, isCaller){
      this.room = roomName;
      this.isCaller = isCaller;
      this.pc = new RTCPeerConnection(pcConfig);

      this.pc.onicecandidate = (e) => {
        if (e.candidate) {
          sendSignal({kind:"candidate", data:e.candidate});
        }
      };

      this.pc.ontrack = (e) => {
        const remote = document.getElementById("remoteVideo");
        if (remote && remote.srcObject !== e.streams[0]) remote.srcObject = e.streams[0];
      };

      try {
        this.localStream = await navigator.mediaDevices.getUserMedia({video:true,audio:true});
        const local = document.getElementById("localVideo");
        if (local) local.srcObject = this.localStream;
        this.localStream.getTracks().forEach(track => this.pc.addTrack(track, this.localStream));
      } catch (e){
        alert("Camera/Microphone permission required: " + e.message);
        return;
      }

      this.openWS();

      if (this.isCaller) {
        const offer = await this.pc.createOffer();
        await this.pc.setLocalDescription(offer);
        sendSignal({kind:"offer", data: this.pc.localDescription});
      }
    },

    openWS: function(){
      this.ws = new WebSocket(WS_URL_BASE + encodeURIComponent(this.room) + "/");
      this.ws.onopen = () => console.log("WS open");
      this.ws.onclose = () => console.log("WS closed");
      this.ws.onerror = (e) => console.error("WS err", e);
      this.ws.onmessage = async (msg) => {
        const payload = JSON.parse(msg.data);
        const kind = payload.kind;
        const data = payload.data;
        if (kind === "offer" && !this.isCaller) {
          await this.pc.setRemoteDescription(new RTCSessionDescription(data));
          const answer = await this.pc.createAnswer();
          await this.pc.setLocalDescription(answer);
          sendSignal({kind:"answer", data: this.pc.localDescription});
        } else if (kind === "answer" && this.isCaller) {
          await this.pc.setRemoteDescription(new RTCSessionDescription(data));
        } else if (kind === "candidate") {
          try { await this.pc.addIceCandidate(new RTCIceCandidate(data)); } catch(e) { console.warn(e); }
        } else if (kind === "leave") {
          console.log("Peer left");
        }
      };
    }
  };

  function sendSignal(payload){
    if (!window.WebRTCWS.ws || window.WebRTCWS.ws.readyState !== WebSocket.OPEN) {
      console.warn("WS not open, retrying in 200ms");
      setTimeout(()=> sendSignal(payload),200);
      return;
    }
    window.WebRTCWS.ws.send(JSON.stringify(payload));
  }

  window.addEventListener("beforeunload", function(){
    if (window.WebRTCWS.ws && window.WebRTCWS.ws.readyState === WebSocket.OPEN){
      window.WebRTCWS.ws.send(JSON.stringify({kind:"leave", data:{}}));
    }
  });
})();
