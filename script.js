/* ==========================================
   MOONLIT DESTINY — MAIN ENGINE SCRIPT
   ========================================== */

document.addEventListener("DOMContentLoaded", () => {
  // Audio Controller & Global State
  const bgMusic = document.getElementById("bgMusic");

  const state = {
    currentScene: 1,
    canvas: document.getElementById("skyCanvas"),
    ctx: document.getElementById("skyCanvas").getContext("2d"),
    stars: [],
    sakura: [],
    fireflies: [],
    meteors: []
  };

  /* ------------------------------------------
     0. Audio Helper Function
     ------------------------------------------ */
  function playAudio(srcPath) {
    if (srcPath) {
      bgMusic.src = srcPath;
    }
    bgMusic.play().catch(err => {
      console.log("Audio play waiting for user gesture:", err);
    });
  }

  /* ------------------------------------------
     1. Canvas Particle Systems (Stars, Sakura, Fireflies)
     ------------------------------------------ */
  function initCanvas() {
    state.canvas.width = window.innerWidth;
    state.canvas.height = window.innerHeight;

    // Create Stars
    state.stars = Array.from({ length: 200 }, () => ({
      x: Math.random() * state.canvas.width,
      y: Math.random() * state.canvas.height,
      radius: Math.random() * 1.5,
      alpha: Math.random(),
      speed: Math.random() * 0.02 + 0.005
    }));

    // Create Sakura Petals
    state.sakura = Array.from({ length: 80 }, () => ({
      x: Math.random() * state.canvas.width,
      y: Math.random() * state.canvas.height,
      size: Math.random() * 7 + 4,
      speedY: Math.random() * 1 + 0.5,
      speedX: Math.random() * 0.5 - 0.25,
      angle: Math.random() * 360
    }));

    // Create Fireflies
    state.fireflies = Array.from({ length: 30 }, () => ({
      x: Math.random() * state.canvas.width,
      y: Math.random() * state.canvas.height,
      radius: Math.random() * 2 + 1,
      alpha: Math.random(),
      speedX: (Math.random() - 0.5) * 0.5,
      speedY: (Math.random() - 0.5) * 0.5
    }));
  }

  function renderCanvas() {
    state.ctx.clearRect(0, 0, state.canvas.width, state.canvas.height);

    // Draw Stars
    state.stars.forEach(star => {
      star.alpha += star.speed;
      if (star.alpha > 1 || star.alpha < 0) star.speed = -star.speed;
      state.ctx.fillStyle = `rgba(255, 255, 255, ${Math.abs(star.alpha)})`;
      state.ctx.beginPath();
      state.ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      state.ctx.fill();
    });

    // Draw Sakura
    state.sakura.forEach(p => {
      p.y += p.speedY;
      p.x += p.speedX;
      p.angle += 1;
      if (p.y > state.canvas.height) p.y = -10;
      if (p.x > state.canvas.width) p.x = 0;

      state.ctx.save();
      state.ctx.translate(p.x, p.y);
      state.ctx.rotate((p.angle * Math.PI) / 180);
      state.ctx.fillStyle = "rgba(255, 214, 232, 0.7)";
      state.ctx.beginPath();
      state.ctx.ellipse(0, 0, p.size, p.size / 2, 0, 0, Math.PI * 2);
      state.ctx.fill();
      state.ctx.restore();
    });

    // Draw Fireflies
    state.fireflies.forEach(f => {
      f.x += f.speedX;
      f.y += f.speedY;
      if (f.x < 0 || f.x > state.canvas.width) f.speedX *= -1;
      if (f.y < 0 || f.y > state.canvas.height) f.speedY *= -1;

      state.ctx.fillStyle = `rgba(255, 232, 140, ${Math.abs(Math.sin(Date.now() * 0.002 + f.x))})`;
      state.ctx.beginPath();
      state.ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
      state.ctx.fill();
    });

    requestAnimationFrame(renderCanvas);
  }

  window.addEventListener("resize", initCanvas);
  initCanvas();
  renderCanvas();

  /* ------------------------------------------
     2. Scene Navigation System
     ------------------------------------------ */
  function goToScene(sceneNum) {
    const currentElem = document.getElementById(`scene${state.currentScene}`);
    const nextElem = document.getElementById(`scene${sceneNum}`);

    if (currentElem) {
      currentElem.classList.remove("active");
      setTimeout(() => currentElem.classList.add("hide"), 800);
    }

    setTimeout(() => {
      if (nextElem) {
        nextElem.classList.remove("hide");
        void nextElem.offsetWidth;
        nextElem.classList.add("active");
        state.currentScene = sceneNum;
      }
    }, 850);
  }

  function triggerFlash(callback) {
    const flash = document.getElementById("whiteFlash");
    gsap.to(flash, {
      opacity: 1,
      duration: 0.4,
      onComplete: () => {
        if (callback) callback();
        gsap.to(flash, { opacity: 0, duration: 0.8, delay: 0.2 });
      }
    });
  }

  /* ------------------------------------------
     3. Scene Orchestration & Events
     ------------------------------------------ */

  // SCENE 1: Experience Start & Audio Unlock
  const startOverlay = document.getElementById("startOverlay");
  const startBtn = document.getElementById("startExperienceBtn");
  const loaderBox = document.getElementById("loaderBox");
  const progressBar = document.getElementById("progressBar");
  const loaderPercent = document.getElementById("loaderPercent");
  const introQuote = document.getElementById("introQuote");

  startBtn.addEventListener("click", () => {
    // 1. Hide Start Overlay & Show Loader
    startOverlay.classList.add("hide");
    loaderBox.classList.remove("hide");

    // 2. Play seno.mp3 immediately (User click unlocks browser audio!)
    playAudio("music/seno.mp3");

    // 3. Start Loading Bar
    let progress = 0;
    const loaderInterval = setInterval(() => {
      progress += Math.floor(Math.random() * 15) + 5;
      if (progress >= 100) {
        progress = 100;
        clearInterval(loaderInterval);

        // Hide loader, show quote with Next button
        loaderBox.classList.add("hide");
        introQuote.classList.remove("hide");
      }
      progressBar.style.width = `${progress}%`;
      loaderPercent.innerText = `${progress}%`;
    }, 200);
  });

  // Next Button Click on Intro Quote
  document.getElementById("introNextBtn").addEventListener("click", () => {
    goToScene(2);
  });
  // SCENE 2: Unmei -> Shrine (Plays Intro.mp3)
  document.getElementById("beginBtn").addEventListener("click", () => {
    playAudio("music/Intro.mp3");
    gsap.to("#moon", { scale: 1.5, opacity: 0.8, duration: 1.2 });
    triggerFlash(() => {
      goToScene(3);
    });
  });

  // SCENE 3: Shrine Entrance -> Fox Dialogue (Plays Shrine.mp3)
  document.getElementById("enterShrineBtn").addEventListener("click", () => {
    playAudio("music/Shrine.mp3");
    gsap.to("#moon", { opacity: 0, duration: 1 });
    goToScene(4);
    startFoxDialogue();
  });

  // SCENE 4: Typewriter Fox Dialogue
  const dialogueLines = [
    "hey jaanu, bohot wait krwa diya hena ji hum but bs wait khtm ab..hee hee..happyyy birthdayyy januuu, hum na soch rha tha ki aapko wish kaise kre fir bola hum software developer hai bhai, kyun na uska hi use kiya jaye...next kro ji..",
    "hm aa gye hm toh na aap ho anime fan. Toh hum soch kyun na ek website jo animated ho songs khbi try toh nhi but krta aur aapke kuch alg hi krta unexpected ek dm aur aapke fav anime character ke sath krta hum.. hee hee...",
    "Toh hum bola lets go tomoe, toh ready ho aap spl cheeze dekhne ke liye hm ji bolo bolo.. agr hn toh next kro.. and 10..9...8....bushhhhhhhh"
  ];
  let dialogueIdx = 0;

  function typeWriter(text, elementId, speed = 40, callback) {
    const container = document.getElementById(elementId);
    container.innerHTML = "";
    let i = 0;
    const timer = setInterval(() => {
      if (i < text.length) {
        container.innerHTML += text.charAt(i);
        i++;
      } else {
        clearInterval(timer);
        if (callback) callback();
      }
    }, speed);
  }

  function startFoxDialogue() {
    dialogueIdx = 0;
    const nextBtn = document.getElementById("nextDialogueBtn");
    nextBtn.classList.add("hide");

    typeWriter(dialogueLines[0], "typewriterText", 40, () => {
      nextBtn.classList.remove("hide");
    });
  }

  document.getElementById("nextDialogueBtn").addEventListener("click", () => {
    dialogueIdx++;
    const nextBtn = document.getElementById("nextDialogueBtn");
    nextBtn.classList.add("hide");

    if (dialogueIdx < dialogueLines.length) {
      typeWriter(dialogueLines[dialogueIdx], "typewriterText", 40, () => {
        nextBtn.classList.remove("hide");
      });
    } else {
      goToScene(5);
      startCountdown();
    }
  });

  // SCENE 5: Magical Countdown (Plays countdown.mp3)
  function startCountdown() {
    playAudio("music/countdown.mp3"); // Play Countdown Audio
    let count = 10;
    const numDisplay = document.getElementById("countdownNumber");

    const timer = setInterval(() => {
      count--;
      numDisplay.innerText = count;

      // Small confetti burst on each count tick
      confetti({
        particleCount: 15,
        spread: 60,
        origin: { y: 0.6 }
      });

      if (count <= 0) {
        clearInterval(timer);
        triggerFlash(() => {
          playAudio("music/Birthday.mp3"); // Plays Birthday.mp3
          goToScene(6);
          triggerBirthdayConfetti();
        });
      }
    }, 1000);
  }

  // Floating Photos Array (p1.png through p9.png)
  const photos = [
    "assets/p1.png",
    "assets/p2.png",
    "assets/p3.png",
    "assets/p4.png",
    "assets/p5.png",
    "assets/p6.png",
    "assets/p7.png",
    "assets/p8.png",
    "assets/p9.png"
  ];
  
  let photoInterval = null;

  function startFloatingPhotos() {
    const container = document.getElementById("floatingPhotosContainer");
    if (!container) return;
    container.innerHTML = "";

    // Spawns 2 random photos together every 2.2 seconds
    photoInterval = setInterval(() => {
      spawnRandomPhoto(container);
      spawnRandomPhoto(container);
    }, 2200);
  }
  function spawnRandomPhoto(container) {
    const img = document.createElement("img");
    const randomImgSrc = photos[Math.floor(Math.random() * photos.length)];
    img.src = randomImgSrc;
    img.className = "floating-photo";

    const randomRot = (Math.random() * 24 - 12) + "deg";
    img.style.setProperty("--rot", randomRot);

    let x, y;
    const isSide = Math.random() > 0.5;

    if (isSide) {
      x = Math.random() > 0.5 ? Math.random() * 18 + 5 : Math.random() * 15 + 75;
      y = Math.random() * 75 + 10;
    } else {
      x = Math.random() * 75 + 10;
      y = Math.random() > 0.5 ? Math.random() * 15 + 5 : Math.random() * 15 + 75;
    }

    img.style.left = `${x}%`;
    img.style.top = `${y}%`;

    container.appendChild(img);

    setTimeout(() => {
      img.classList.add("show");
    }, 50);

    setTimeout(() => {
      img.classList.remove("show");
      setTimeout(() => {
        img.remove();
      }, 800);
    }, 2500);
  }

  function stopFloatingPhotos() {
    if (photoInterval) {
      clearInterval(photoInterval);
      photoInterval = null;
    }
    const container = document.getElementById("floatingPhotosContainer");
    if (container) container.innerHTML = "";
  }

  // SCENE 6: Birthday Celebration & Confetti Burst
  function triggerBirthdayConfetti() {
    const duration = 3 * 1000;
    const end = Date.now() + duration;

    (function frame() {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 }
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 }
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      } else {
        // Confetti ends after 3 seconds -> Start floating photos p1, p2, p3
        startFloatingPhotos();
      }
    })();
  }

  document.getElementById("toGalleryBtn").addEventListener("click", () => {
    stopFloatingPhotos(); // Stop photo spawning before moving to Scene 7
    goToScene(7);
  });

  

// SCENE 7: 3D Carousel Auto-Rotation, Hover-Pause, & Drag Logic
  const ring = document.getElementById("carouselRing");
  const stage = document.querySelector(".carousel-stage");
  const cards = document.querySelectorAll(".carousel-card");
  const scene7 = document.getElementById("scene7");

  let currentRotation = 0;
  let isDragging = false;
  let isHovered = false;
  let startX = 0;
  let autoRotateInterval = null;
  let hasStartedScene7 = false;

  function startCarousel() {
    if (!autoRotateInterval) {
      autoRotateInterval = setInterval(() => {
        // Only auto-rotate if the user is NOT dragging and NOT hovering over a card
        if (!isDragging && !isHovered) {
          currentRotation += 0.35; // Smooth slow rotation speed
          ring.style.transform = `rotateY(${currentRotation}deg)`;
        }
      }, 30);
    }
  }

  // Pause rotation when hovering over any card so it stops to read the message
  cards.forEach(card => {
    card.addEventListener("mouseenter", () => {
      isHovered = true;
    });
    card.addEventListener("mouseleave", () => {
      // Small delay before resuming auto-rotation when mouse leaves
      setTimeout(() => {
        if (!isDragging) {
          isHovered = false;
        }
      }, 200);
    });
  });

  // Mouse Drag / Touch Controls to spin manually
  stage.addEventListener("mousedown", (e) => {
    isDragging = true;
    startX = e.clientX;
    ring.style.transition = "none";
  });

  window.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    const deltaX = e.clientX - startX;
    startX = e.clientX;
    currentRotation += deltaX * 0.5; // Drag sensitivity
    ring.style.transform = `rotateY(${currentRotation}deg)`;
  });

  window.addEventListener("mouseup", () => {
    if (isDragging) {
      isDragging = false;
      ring.style.transition = "transform 0.2s ease-out";
    }
  });

  // Mobile Touch Support
  stage.addEventListener("touchstart", (e) => {
    isDragging = true;
    startX = e.touches[0].clientX;
    ring.style.transition = "none";
  });

  window.addEventListener("touchmove", (e) => {
    if (!isDragging) return;
    const deltaX = e.touches[0].clientX - startX;
    startX = e.touches[0].clientX;
    currentRotation += deltaX * 0.5;
    ring.style.transform = `rotateY(${currentRotation}deg)`;
  });

  window.addEventListener("touchend", () => {
    isDragging = false;
    ring.style.transition = "transform 0.2s ease-out";
  });

  // Auto-detect when Scene 7 becomes visible to play music and start rotation automatically
  const observer = new MutationObserver(() => {
    if (scene7 && !scene7.classList.contains("hide") && !hasStartedScene7) {
      hasStartedScene7 = true;
      
      // Play perfect.mp3 exclusively during the carousel
      playAudio("music/perfect.mp3");
      
      // Start carousel rotation
      startCarousel();
    }
  });

  if (scene7) {
    observer.observe(scene7, { attributes: true, attributeFilter: ["class"] });
  }

 
 // "Read My Heart" Button Click Handler (Transitions to Scene 8 )
  const toLetterBtn = document.getElementById("toLetterBtn");
  if (toLetterBtn) {
    toLetterBtn.addEventListener("click", () => {
      goToScene(8); 
      playAudio("music/janam.mp3"); 

      // Hide button initially while typing
      const toEndingBtn = document.getElementById("toEndingBtn");
      if (toEndingBtn) {
        toEndingBtn.classList.add("hide");
      }

      // Your complete love letter text
      const letterMessage = `so hi januuuu aapko pata aap hummara dil padh rhe aur dill ke baate jo hai woh toh bina bataye aap sun lete ho....😚
          jaise ki hum aapse inna sara wala labbu krte hai ji hee he ji aur fir ji innna sara pyaar ji appse hee hee kya hi bole ji ki i laabbuuuu so much.....
          aur janu aapka sharmana gussa krna hr ek cheez pr kayal hai,, kya bole ji ab ji kuch aa hi nhi rha hai woh hota hai na..........
          ki jb koi bohot spl ho jata hai,, ki jb had se jada pyyara ho jata hai,, ki jb koi jaan se bhi jada pyaara lgne lgta hai..,, aur jb koi pyyar se bole ki...,
          ki bs tum chahiye,,  tum hi chahiye aur tumhare sath hi rehna hai, humesha aur ek acha sa future toh fir bs tb kuch aata hi nhi hai bolne ko ka batyeeee.....
          bs yahi reh jata hai ki tumko chahte hai tumko chahte rhengeeeee.....🫶
          tumnse pyaar krte hai tumse pyaar krte rehengeeeeee.....😚
          hummesha tumhare hi rhengeeeee tum bhi meri hi rehnaa humeshaaa ke liye kyunki ye thoda pggu tumhara bina pgglu ho jane se dur nhi rhega.....
          Aur jaanuuu ji meri pyyarii pyyariii bithday girl....🥰
          sarrrii buri nazar dur meri pyyarii januuuu seee....😈
          hum fir wahi line bolega ki bhgwann ji aapko sadbudhi de aur hume smjhdaari ki hum aapki poori life inni pyaari bna rhe hum jinnnnaaa.....🤗
          aapne hummara hr din khushiuon se bhr diya hai hum chahta hai ki aap bs humse pyyaar kro aur hum bs aapse pyaarr kre aur innnnaa jadaaa waalaa successfull ho life mien ki bs hr cheez reach mien ho apne..
          aur jbse aapne ek dusre se mile hai ji apn ek dusre ko innnee pyaar se apne bache ki trh smbhalte hai hee he aisa hi aage hr cheeze ek dusre ko protect krte hue successfull ho rhe hai hee hee muwahhhhhhhhhhhh meri janu jii....`;

      // Run typewriter and reveal button + auto-scroller when finished
      typeWriterEffect(letterMessage, "letterBody", 30, () => {
        if (toEndingBtn) {
          toEndingBtn.classList.remove("hide");
        }
      });
    });
  }

  // TYPEWRITER EFFECT FUNCTION WITH AUTO-SCROLLER & STYLING
  function typeWriterEffect(text, elementId, speed = 30, callback) {
    const element = document.getElementById(elementId);
    if (!element) return;

    // Apply better font, line spacing, and clean scrollable styles directly to container
    element.style.fontFamily = "'Patrick Hand', cursive, sans-serif";
    element.style.fontSize = "1.2rem";
    element.style.lineHeight = "1.6";
    element.style.maxHeight = "350px";
    element.style.overflowY = "auto";
    element.style.paddingRight = "10px";
    element.style.textAlign = "left";
    element.style.whiteSpace = "pre-wrap";

    // Soft glowing effect (change color/spread as you like)
    element.style.color = "#fff6fb";
    element.style.textShadow = "0 0 8px rgba(255, 182, 193, 0.8), 0 0 15px rgba(255, 105, 180, 0.5)";

    element.innerHTML = "";
    let i = 0;

    function type() {
      if (i < text.length) {
        element.innerHTML += text.charAt(i);
        // Auto-scroll downwards as typing happens
        element.scrollTop = element.scrollHeight;
        i++;
        setTimeout(type, speed);
      } else if (callback) {
        callback();
      }
    }
    type();
  }

  // SCENE 8 -> SCENE 8.5: "LOOK UP AT THE STARS" opens Wildcard Video
  document.getElementById("toEndingBtn").addEventListener("click", () => {
    goToScene("8_5");

    const tomoeVideo = document.getElementById("tomoeVideo");
    
    if (typeof bgMusic !== 'undefined' && bgMusic) {
      bgMusic.pause();
    }

    // Reset video and play automatically
    tomoeVideo.currentTime = 0;
    tomoeVideo.play().catch(err => console.log("Autoplay deferred:", err));
  });

  // SCENE 8.5 -> SCENE 9: Video Next / Ending Transition
  document.getElementById("videoNextBtn").addEventListener("click", () => {
    const tomoeVideo = document.getElementById("tomoeVideo");
    tomoeVideo.pause();
    
    // Play Ending.mp3 for the final card
    playAudio("music/Ending.mp3");
    
    goToScene(9);
  });
 const replayBtn = document.getElementById("replayBtn");
  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      playAudio("music/seno.mp3");
      if (typeof gsap !== 'undefined') {
        gsap.to("#moon", { opacity: 1, scale: 1, duration: 1 });
      }
      goToScene(1); // Change this to 1 (or whatever number your starting scene is)
    });
  }
});
