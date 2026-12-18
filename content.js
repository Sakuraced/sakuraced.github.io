window.homepage = {
  "profile": {
    "name": "Zishang Chen",
    "nativeName": "陈子上",
    "role": "MPhil Student in Artificial Intelligence",
    "school": "Gaoling School of Artificial Intelligence",
    "university": "Renmin University of China",
    "universityUrl": "https://www.ruc.edu.cn/",
    "city": "Beijing, China",
    "email": "zishangchen@ruc.edu.cn",
    "portrait": "",
    "advisors": "",
    "availability": "",
    "office": "",
    "phone": "",
    "qr": "",
    "cv": "assets/zishang-chen-cv.pdf",
    "bio": [
      [
        "I am an MPhil student at Renmin University of China’s Gaoling School of Artificial Intelligence, where I am advised by ",
        {"text":"Professor Qi Qi", "url":"https://ai.ruc.edu.cn/GSAI_HOME/FACULTYn/QiQi/index.htm"},
        ". I received my B.Eng. in Artificial Intelligence from Nanjing University of Aeronautics and Astronautics."
      ],
      "I study differentiable optimization and reinforcement learning. I want to build AI systems that make decisions under complex constraints and learn from the consequences."
    ],
    "links": {
      "Google Scholar": "https://scholar.google.com/citations?user=PFQpYgkAAAAJ",
      "GitHub": "https://github.com/Sakuraced",
      "DBLP": "https://dblp.org/pid/357/5521.html",
      "ORCID": "https://orcid.org/0009-0000-6769-0307",
      "OpenReview": "https://openreview.net/profile?id=~Zishang_Chen1",
      "LinkedIn": "",
      "X": ""
    }
  },
  "news": [
    {"date":"Dec 2026", "text":"MERA, our paper on sequential reranking, will appear at ICLR 2027.", "target":"mera"},
    {"date":"Dec 2026", "text":"Our paper on multi-commodity flow will appear at AAAI 2027.", "target":"psof"},
    {"date":"Sep 2026", "text":"Our paper on network design will appear at NeurIPS 2026.", "target":"cdpg"},
    {"date":"Jul 2026", "text":"I joined Tencent Marketing to work on generative ad retrieval.", "target":"experience"},
    {"date":"Jan 2026", "text":"I joined Huawei AppGallery to work on ad reranking.", "target":"huawei"},
    {"date":"Sep 2025", "text":"I started my MPhil at Renmin University of China.", "target":"education"}
  ],
  "interests": [
    {"title":"Differentiable optimization", "text":"How can a model satisfy constraints by design? I study smooth maps from model outputs to feasible decisions and ways to train models through optimization."},
    {"title":"Reinforcement learning", "text":"Which decisions deserve credit for a later outcome? I study how to use delayed feedback to improve the choices a policy makes over time."}
  ],
  "authorMarkers": {
    "equal": {"symbol":"*", "label":"Equal contribution"},
    "firstStudent": {"symbol":"†", "label":"First student author"}
  },
  "publications": [
    {
      "id":"mera", "status":"accepted", "year":2027, "venue":"ICLR",
      "book":"International Conference on Learning Representations",
      "title":"MERA: Matrix-Entropy Reranking Actor-Critic for Sequential Recommendation",
      "authors":["Zishang Chen","Zhiyuan Julian Su","Pinyan Lu","Qi Qi"],
      "equal":[0,1],
      "figure":"assets/figures/mera.png",
      "caption":"Figures 1 and 2. The top panel shows how reranking decisions affect rewards throughout a session. The bottom panel shows how MERA builds a ranked list and learns from user feedback.",
      "links":{"Paper":"https://openreview.net/pdf?id=VZnSpEBANv","OpenReview":"https://openreview.net/forum?id=VZnSpEBANv"}
    },
    {
      "id":"psof", "status":"accepted", "year":2027, "venue":"AAAI",
      "book":"AAAI Conference on Artificial Intelligence",
      "title":"Learning Acyclic Supports for Efficient Multi-Commodity Flow",
      "authors":["Zishang Chen","Yunan Li","Zhiyuan Julian Su","Qi Qi"],
      "equal":[],
      "figure":"assets/figures/psof.png",
      "caption":"Figure 5. Solve time and solution quality across network sizes. Red squares mark PSOF. Points closer to the upper left indicate faster, higher-quality solutions.",
      "links":{"Paper":"","Code & appendix":"https://github.com/Sakuraced/PSOF-AAAI2027"}
    },
    {
      "id":"cdpg", "status":"accepted", "year":2026, "venue":"NeurIPS",
      "book":"Advances in Neural Information Processing Systems",
      "title":"Differentiating Network Design Objectives for Balancing Cost and Distance",
      "authors":["Zishang Chen","Longhe Lin","Zhiyuan Julian Su","Qi Qi"],
      "equal":[0,1],
      "figure":"assets/figures/cdpg.png",
      "caption":"The CDPG pipeline. A next-hop policy is optimized to balance network construction cost and routing distance.",
      "links":{"Paper":"https://openreview.net/pdf?id=YuYZQCQoQp","Conference":"https://neurips.cc/virtual/2026/poster/151671","Code":"https://github.com/Sakuraced/Cost-Distance-Policy-Gradient-CDPG"}
    },
    {
      "id":"tmc", "status":"published", "year":2025, "venue":"IEEE TMC",
      "journal":"IEEE Transactions on Mobile Computing", "volume":"24", "number":"5", "pages":"4086–4103",
      "title":"Reinforcement Learning-Based Dual-Identity Double Auction in Personalized Federated Learning",
      "authors":["Juan Li","Zishang Chen","Tianzi Zang","Tong Liu","Jie Wu","Yanmin Zhu"],
      "firstStudent":[1],
      "equal":[], "doi":"10.1109/TMC.2024.3521304",
      "figure":"assets/figures/tmc.png",
      "caption":"Figure 4. The double auction in personalized federated learning. Each participant can both buy and sell models.",
      "links":{"Paper":"https://cis.temple.edu/~jiewu/research/publications/Publication_files/Reinforcement_Learning-Based_Dual-Identity_Double_Auction_in_Personalized_Federated_Learning.pdf"}
    },
    {
      "id":"sdie", "status":"published", "year":2024, "venue":"ECAI",
      "book":"European Conference on Artificial Intelligence", "pages":"194–201",
      "title":"Segmentation-Driven Image Enhancement Based on Deep Reinforcement Learning",
      "authors":["Yihong Liu","Zishang Chen","Yukang Cui","Piji Li"],
      "equal":[0,1], "doi":"10.3233/FAIA240488",
      "figure":"assets/figures/sdie.png",
      "caption":"Figure 7. Each column shows a surface defect. From top to bottom, the rows show the original image, the enhanced image, SDIE and SAM segmentations, and the ground-truth mask.",
      "links":{"Paper":"https://ebooks.iospress.nl/pdf/doi/10.3233/FAIA240488"}
    },
    {
      "id":"wcnc", "status":"published", "showOnHome":false, "year":2024, "venue":"IEEE WCNC",
      "book":"IEEE Wireless Communications and Networking Conference", "pages":"1–6",
      "title":"Model Selection Based on DRL: Improving Personal Model Performance in Federated Learning",
      "authors":["Zishang Chen","Juan Li","Kun Zhu","Changyan Yi","Tianzi Zang"],
      "equal":[], "doi":"10.1109/WCNC57260.2024.10571185",
      "figure":"", "caption":"", "links":{}
    },
    {
      "id":"turc", "status":"published", "showOnHome":false, "year":2023, "venue":"ACM TURC",
      "book":"ACM Turing Award Celebration Conference – China", "pages":"17–18",
      "title":"Double Auction Mechanism Design in Federated Learning",
      "authors":["Zishang Chen","Juan Li"],
      "equal":[], "doi":"10.1145/3603165.3607374",
      "figure":"", "caption":"", "links":{}
    }
  ],
  "education": [
    {
      "school":"Renmin University of China", "url":"https://www.ruc.edu.cn/", "logo":"assets/marks/ruc.png", "logoZoom":1.2,
      "degree":"MPhil in Artificial Intelligence", "department":"Gaoling School of Artificial Intelligence",
      "period":"Sep 2025 – Present", "city":"Beijing, China", "details":""
    },
    {
      "school":"Nanjing University of Aeronautics and Astronautics", "url":"https://www.nuaa.edu.cn/", "logo":"assets/marks/nuaa.jpg",
      "degree":"B.Eng. in Artificial Intelligence", "department":"College of Computer Science and Technology",
      "period":"Sep 2021 – Jul 2025", "city":"Nanjing, China",
      "details":"AI Innovation Class"
    }
  ],
  "experience": [
    {
      "id":"tencent-retrieval", "company":"Tencent Marketing", "logo":"assets/marks/tencent.svg",
      "period":"Jul 2026 – Present", "city":"", "advisor":"",
      "role":"Intern", "topic":"Generative ad retrieval"
    },
    {
      "id":"huawei", "company":"Huawei AppGallery", "logo":"assets/marks/huawei.png",
      "period":"Jan 2026 – Jul 2026", "city":"", "advisor":"",
      "role":"Intern", "topic":"Sequential ad reranking"
    },
    {
      "id":"tencent-bidding", "company":"Tencent Marketing", "logo":"assets/marks/tencent.svg",
      "period":"Nov 2025 – Jan 2026", "city":"", "advisor":"",
      "role":"Intern", "topic":"Real-time bidding"
    }
  ],
  "awards": [
    {"name":"National Scholarship", "detail":"", "year":""},
    {"name":"National First Prize, China Software Cup", "detail":"", "year":""},
    {"name":"AVIC Scholarship", "detail":"", "year":""}
  ],
  "service": [
    {"name":"Reviewer", "detail":"WWW", "year":"2027"},
    {"name":"Reviewer", "detail":"WSDM", "year":"2027"}
  ]
};
