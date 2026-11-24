/**
 * Talented Solutions — Interactive Text-Only Chatbot Widget
 * Powered by knowledge.txt (Official Knowledge Base)
 * Position: Bottom-Right Corner
 */

(function() {
  'use strict';

  // Configuration
  const CONFIG = {
    knowledgeUrl: 'knowledge.txt',
    assistantName: 'Talented Assistant',
    typingDelayMs: 400
  };

  // Cached knowledge text from knowledge.txt
  let cachedKnowledge = '';

  // Embedded Knowledge Fallback Corpus (Ensures instant answers even offline or under file:// protocol)
  const KNOWLEDGE_RESPONSES = [
    {
      keywords: ['what is eor', 'how does eor work', 'what is employer of record', 'eor mean', 'how it works', 'explain eor'],
      answer: "An <strong>Employer of Record (EOR)</strong> legally employs your South African team members through our registered entity in Pretoria. We take care of compliant employment contracts, payroll, SARS taxes (PAYE), UIF, and HR administration, while you direct their day-to-day work. No local entity is needed on your side!<br><br><a href='index.html#compliance'>Learn more about our compliance</a> or <a href='contact.html'>talk to us</a>."
    },
    {
      keywords: ['who employs', 'who is the employer', 'legal employer', 'who actually employs', 'contract with'],
      answer: "<strong>Talented Solutions does.</strong> Your staff are permanently employed by Talented Solutions under South African labour law, while working day to day directly for your business."
    },
    {
      keywords: ['price', 'pricing', 'fee', 'cost', 'how much', 'rate', 'quote', 'finder fee', 'finders fee'],
      answer: "We offer simple, transparent pricing:<br>• <strong>You find, we employ:</strong> Flat monthly fee covering payroll, statutory contributions, and ongoing HR.<br>• <strong>We find and employ:</strong> &pound;1,000 finder's fee + flat monthly fee.<br>• <strong>Something else:</strong> Bespoke pricing for multiple hires or custom offshore arrangements.<br><br><a href='pricing.html'>View full pricing details</a> or <a href='contact.html'>request a tailored quote</a>."
    },
    {
      keywords: ['find candidate', 'source', 'recruitment', 'sourcing', 'we find', 'hire someone', 'find talent', 'headhunt'],
      answer: "Yes! Under our <strong>'We find and employ'</strong> model, we source, screen, and interview top South African candidates for a transparent &pound;1,000 finder's fee. Once selected, we handle compliant employment, onboarding, and payroll under our flat monthly fee."
    },
    {
      keywords: ['how quickly', 'start date', 'timeline', 'how fast', 'when can they start', 'onboarding time'],
      answer: "Usually <strong>very quickly</strong>! The exact start date depends on the candidate's existing notice period and the depth of background screening you require. Once terms are agreed, contracts can be issued swiftly."
    },
    {
      keywords: ['laptop', 'computer', 'it equipment', 'hardware', 'screens', 'monitors', 'tech'],
      answer: "Yes! If your new hire needs a laptop or IT equipment, we procure, configure, and ship it locally within South Africa so they are ready to work from day one."
    },
    {
      keywords: ['compliance', 'labour law', 'labor law', 'tax', 'sars', 'paye', 'uif', 'sdl', 'coida', 'misclassification', 'contractor'],
      answer: "Compliance is at the core of what we do in South Africa:<br>• <strong>Permanent employment:</strong> Staff are permanently employed under South African law, avoiding severe contractor misclassification risks.<br>• <strong>Statutory taxes:</strong> PAYE, UIF, SDL, and COIDA are calculated and paid on time to SARS.<br>• <strong>Labour disputes:</strong> We handle employee relations, disciplinary processes, and CCMA proceedings end-to-end.<br><br><a href='compliance.html'>Read our Compliance overview</a>."
    },
    {
      keywords: ['move them', 'own entity', 'transfer', 'transition', 'later', 'incorporate', 'section 197'],
      answer: "Yes. If your organisation chooses to set up its own registered South African entity down the line, we will facilitate a smooth, compliant transfer (under Section 197) of your staff to your new entity."
    },
    {
      keywords: ['end arrangement', 'termination', 'dismissal', 'fire', 'notice period', 'offboarding', 'leave'],
      answer: "We handle the complete offboarding process in strict compliance with South African labour law, including statutory notice periods, fair process, and required severance/UI-19 documentation."
    },
    {
      keywords: ['background check', 'vetting', 'screening', 'criminal', 'credit', 'qualification', 'reference'],
      answer: "We conduct comprehensive pre-employment vetting, including <strong>Criminal record checks, Credit checks, Qualification authentications</strong>, and past <strong>Employment reference checks</strong>."
    },
    {
      keywords: ['office', 'location', 'where are you', 'address', 'pretoria', 'london', 'uk office', 'sa office'],
      answer: "We have physical offices in both South Africa and the UK:<br>• <strong>South Africa Office:</strong> Summit Place, Building 3, 221 Garsfontein Road, Pretoria.<br>• <strong>UK Office:</strong> 2nd Floor, 19-21 Great Tower Street, London, EC3R 5AR.<br><br><a href='contact.html'>View our offices on Google Maps</a>."
    },
    {
      keywords: ['leadership', 'who runs', 'founder', 'tom haines', 'burger', 'botes', 'jo dixon', 'group', 'talenthub', 'abacus'],
      answer: "Talented Solutions is led by Founder <strong>Tom Haines</strong> (17+ years recruitment leadership), CFO <strong>Burger Botes</strong> (ACMA accountant with 20 years UK/SA finance experience), and Outsource Leader <strong>Jo Dixon</strong>. We are part of the same group as <strong>TalentHub International</strong> and <strong>Abacus Resource Solutions</strong>.<br><br><a href='about.html'>Read about our team</a>."
    },
    {
      keywords: ['contact', 'human', 'speak to someone', 'talk to someone', 'phone', 'email', 'whatsapp', 'call', 'representative', 'agent'],
      answer: "You can speak with our team directly:<br>• 💬 <strong>WhatsApp:</strong> <a href='https://wa.me/442039486600' target='_blank' rel='noopener'>Chat on WhatsApp (+44 203 948 6600)</a><br>• ✉️ <strong>Email:</strong> <a href='mailto:Info@talented-solutions.co.uk'>Info@talented-solutions.co.uk</a><br>• 📞 <strong>Phone:</strong> <a href='tel:+442039486600'>+44 (0) 203 948 6600</a><br>• 📝 <strong>Form:</strong> <a href='contact.html'>Send a message via our contact page</a>"
    },
    {
      keywords: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good day'],
      answer: "Hello! 👋 How can I help you today? Feel free to ask about our Employer of Record services in South Africa, pricing, compliance, hiring timelines, or IT hardware."
    }
  ];

  // Fetch knowledge.txt in background
  function loadKnowledgeBase() {
    // Detect relative path for knowledge.txt depending on page depth
    const pathPrefix = window.location.pathname.includes('/files/') ? '../' : '';
    const targetUrl = pathPrefix + CONFIG.knowledgeUrl;

    fetch(targetUrl)
      .then(res => {
        if (!res.ok) throw new Error('Status: ' + res.status);
        return res.text();
      })
      .then(text => {
        cachedKnowledge = text;
      })
      .catch(err => {
        // Quiet fallback to embedded knowledge
      });
  }

  // Answer matching logic
  function generateAnswer(query) {
    const cleanQuery = query.toLowerCase().trim();

    // 1. Direct rule match
    for (const item of KNOWLEDGE_RESPONSES) {
      for (const kw of item.keywords) {
        if (cleanQuery.includes(kw)) {
          return item.answer;
        }
      }
    }

    // 2. Search against fetched knowledge.txt if available
    if (cachedKnowledge && cachedKnowledge.length > 100) {
      const words = cleanQuery.split(/\s+/).filter(w => w.length > 3);
      if (words.length > 0) {
        const paragraphs = cachedKnowledge.split(/\n\s*\n/);
        let bestScore = 0;
        let bestParagraph = '';

        for (const p of paragraphs) {
          const lowerP = p.toLowerCase();
          let score = 0;
          for (const w of words) {
            if (lowerP.includes(w)) score++;
          }
          if (score > bestScore) {
            bestScore = score;
            bestParagraph = p;
          }
        }

        if (bestScore >= 2 && bestParagraph) {
          // Format the paragraph cleanly
          const sanitized = bestParagraph.replace(/^[-=*\s]+/gm, '').trim();
          return sanitized.replace(/\n/g, '<br>') + "<br><br>Would you like to speak to a specialist? <a href='contact.html'>Get in touch with our team</a> or <a href='https://wa.me/442039486600' target='_blank'>WhatsApp us</a>.";
        }
      }
    }

    // 3. Helpful default fallback
    return "Thank you for asking! Talented Solutions is your on-the-ground Employer of Record in South Africa. We handle compliant employment, contracts, payroll, and HR support for your South African hires.<br><br>For specific details or custom requirements, please feel free to <a href='contact.html'>send us a message</a> or chat with us on <a href='https://wa.me/442039486600' target='_blank' rel='noopener'>WhatsApp</a>.";
  }

  // Helper to format timestamp
  function getTimestamp() {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  // Initialize Chatbot UI
  function initChatbot() {
    // If widget already exists in HTML, don't recreate
    if (document.getElementById('chatbotLauncher')) return;

    // Create Launcher Button
    const launcher = document.createElement('button');
    launcher.id = 'chatbotLauncher';
    launcher.className = 'chatbot-launcher';
    launcher.type = 'button';
    launcher.setAttribute('aria-label', 'Open chat assistant');
    launcher.setAttribute('aria-expanded', 'false');
    launcher.innerHTML = `
      <svg class="icon-chat" viewBox="0 0 24 24" role="img" aria-hidden="true">
        <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.2L4 17.2V4h16v12z"/>
        <path d="M7 9h10v2H7zm0-3h10v2H7zm0 6h7v2H7z"/>
      </svg>
      <svg class="icon-close" viewBox="0 0 24 24" role="img" aria-hidden="true">
        <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
      </svg>
    `;

    // Create Launcher Prompt Pill
    const promptPill = document.createElement('div');
    promptPill.id = 'chatbotLauncherPrompt';
    promptPill.className = 'chatbot-launcher-prompt';
    promptPill.innerHTML = `<span class="pulse-dot"></span> Have a question? Ask us`;

    // Create Chatbot Window
    const chatWindow = document.createElement('div');
    chatWindow.id = 'chatbotWindow';
    chatWindow.className = 'chatbot-window';
    chatWindow.setAttribute('role', 'dialog');
    chatWindow.setAttribute('aria-label', 'Chat with Talented Solutions Assistant');
    chatWindow.innerHTML = `
      <div class="chatbot-header">
        <div class="chatbot-header-left">
          <div class="chatbot-avatar">
            <svg viewBox="0 0 200 200" role="img" aria-hidden="true">
              <circle cx="100" cy="100" r="92" fill="#F2F4F5" stroke="#2E2E36" stroke-width="4"></circle>
              <g transform="translate(100,105) scale(0.48) translate(-132.7,-116.3)">
                <path d="M239.4,129.2 L216.2,163.2 L187.3,192.6 L175.4,200.8 L150.9,208.7 L148.8,213.7 L139.2,211.1 L131.4,214.5 L114.3,211.0 L98.2,212.3 L68.5,222.3 L58.8,229.1 L51.6,229.5 L44.9,223.1 L39.6,222.8 L32.8,214.7 L32.1,217.2 L24.9,189.7 L30.0,186.4 L29.6,172.6 L0.0,116.9 L7.6,108.0 L13.8,113.0 L16.4,120.7 L33.4,125.4 L41.9,124.1 L56.0,114.9 L56.0,48.3 L69.6,68.1 L68.2,79.1 L71.7,85.4 L83.0,83.6 L98.3,70.1 L102.2,61.5 L109.9,57.3 L124.1,64.5 L136.9,65.4 L147.0,61.2 L151.4,47.0 L159.9,45.5 L169.9,26.7 L184.1,13.3 L206.4,0.0 L212.8,0.2 L220.5,3.3 L225.8,1.1 L234.2,2.9 L245.8,41.1 L244.3,67.7 L231.8,65.6 L226.2,83.9 L235.6,93.7 L244.8,91.7 L248.0,83.7 L260.0,83.9 L254.2,112.0 L250.1,120.1 L239.4,129.2 Z" fill="#0E8C8C"></path>
              </g>
            </svg>
            <span class="chatbot-status-dot"></span>
          </div>
          <div class="chatbot-title-box">
            <span class="chatbot-title">Talented Assistant</span>
            <span class="chatbot-subtitle">South African EOR Specialist • Text Only</span>
          </div>
        </div>
        <button type="button" class="chatbot-close-btn" id="chatbotCloseBtn" aria-label="Close chat assistant">&times;</button>
      </div>

      <div class="chatbot-body" id="chatbotBody">
        <div class="chatbot-message assistant">
          <div class="chatbot-bubble">
            Hello! 👋 I'm your Talented Solutions guide. I can answer questions about hiring in South Africa, our Employer of Record service, pricing, compliance, and onboarding. What would you like to know?
          </div>
          <span class="chatbot-time">${getTimestamp()}</span>
        </div>

        <div class="chatbot-quick-prompts" id="chatbotQuickPrompts">
          <span class="chatbot-quick-prompts-label">Suggested Questions:</span>
          <div class="chatbot-chips">
            <button type="button" class="chatbot-chip" data-question="What is an EOR?">What is an EOR?</button>
            <button type="button" class="chatbot-chip" data-question="What are your fees?">What are your fees?</button>
            <button type="button" class="chatbot-chip" data-question="Who actually employs the staff member?">Who employs the staff?</button>
            <button type="button" class="chatbot-chip" data-question="How quickly can someone start?">How quickly can they start?</button>
            <button type="button" class="chatbot-chip" data-question="Can you procure laptops and IT equipment?">Do you provide laptops?</button>
            <button type="button" class="chatbot-chip" data-question="Speak to a human">Speak to a human</button>
          </div>
        </div>
      </div>

      <div class="chatbot-footer">
        <form class="chatbot-input-row" id="chatbotForm">
          <input type="text" id="chatbotInput" class="chatbot-input" placeholder="Type your question..." aria-label="Your question" autocomplete="off" required>
          <button type="submit" id="chatbotSendBtn" class="chatbot-send-btn" aria-label="Send message">
            <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
            </svg>
          </button>
        </form>
        <p class="chatbot-disclaimer">Text-only assistant • Powered by Talented Solutions Knowledge Base</p>
      </div>
    `;

    document.body.appendChild(promptPill);
    document.body.appendChild(launcher);
    document.body.appendChild(chatWindow);

    // Elements
    const closeBtn = document.getElementById('chatbotCloseBtn');
    const chatbotBody = document.getElementById('chatbotBody');
    const chatbotForm = document.getElementById('chatbotForm');
    const chatbotInput = document.getElementById('chatbotInput');
    const quickPrompts = document.getElementById('chatbotQuickPrompts');

    // Prompt pill banner visibility
    setTimeout(() => {
      if (!chatWindow.classList.contains('is-open')) {
        promptPill.classList.add('is-visible');
      }
    }, 1800);

    // Toggle chat window
    function toggleChat(forceOpen) {
      const isOpen = chatWindow.classList.contains('is-open');
      const shouldOpen = forceOpen !== undefined ? forceOpen : !isOpen;

      if (shouldOpen) {
        chatWindow.classList.add('is-open');
        launcher.classList.add('is-active');
        launcher.setAttribute('aria-expanded', 'true');
        promptPill.classList.remove('is-visible');
        setTimeout(() => chatbotInput.focus(), 150);
      } else {
        chatWindow.classList.remove('is-open');
        launcher.classList.remove('is-active');
        launcher.setAttribute('aria-expanded', 'false');
      }
    }

    launcher.addEventListener('click', () => toggleChat());
    closeBtn.addEventListener('click', () => toggleChat(false));

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && chatWindow.classList.contains('is-open')) {
        toggleChat(false);
      }
    });

    // Send user message
    function handleSend(userText) {
      const text = userText || chatbotInput.value.trim();
      if (!text) return;

      // Reset input
      chatbotInput.value = '';

      // Append user bubble
      const userMsgEl = document.createElement('div');
      userMsgEl.className = 'chatbot-message user';
      userMsgEl.innerHTML = `
        <div class="chatbot-bubble">${escapeHtml(text)}</div>
        <span class="chatbot-time">${getTimestamp()}</span>
      `;
      chatbotBody.appendChild(userMsgEl);

      // Hide starter prompt chips after first user question
      if (quickPrompts) {
        quickPrompts.style.display = 'none';
      }

      // Add typing indicator
      const typingEl = document.createElement('div');
      typingEl.className = 'chatbot-typing';
      typingEl.id = 'chatbotTypingIndicator';
      typingEl.innerHTML = `<span></span><span></span><span></span>`;
      chatbotBody.appendChild(typingEl);
      chatbotBody.scrollTop = chatbotBody.scrollHeight;

      // Simulate natural thinking delay & respond
      setTimeout(() => {
        if (typingEl.parentNode) {
          typingEl.parentNode.removeChild(typingEl);
        }

        const replyHtml = generateAnswer(text);
        const assistantMsgEl = document.createElement('div');
        assistantMsgEl.className = 'chatbot-message assistant';
        assistantMsgEl.innerHTML = `
          <div class="chatbot-bubble">${replyHtml}</div>
          <span class="chatbot-time">${getTimestamp()}</span>
        `;
        chatbotBody.appendChild(assistantMsgEl);
        chatbotBody.scrollTop = chatbotBody.scrollHeight;
      }, CONFIG.typingDelayMs);
    }

    // Submit handler
    chatbotForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleSend();
    });

    // Handle suggestion chips
    chatWindow.addEventListener('click', (e) => {
      const chip = e.target.closest('.chatbot-chip');
      if (chip) {
        const question = chip.getAttribute('data-question');
        handleSend(question);
      }
    });

    // Helper: sanitize user text
    function escapeHtml(string) {
      const div = document.createElement('div');
      div.innerText = string;
      return div.innerHTML;
    }
  }

  // Load knowledge base & initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      loadKnowledgeBase();
      initChatbot();
    });
  } else {
    loadKnowledgeBase();
    initChatbot();
  }

})();
