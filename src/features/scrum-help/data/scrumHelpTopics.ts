import type {
  ScrumHelpGroup,
  ScrumHelpTopic,
  ScrumHelpTopicId,
} from "../types";

export const SCRUM_HELP_GROUPS: readonly ScrumHelpGroup[] = [
  { id: "getting-started", labelKey: "scrumHelp.groups.gettingStarted" },
  { id: "product-planning", labelKey: "scrumHelp.groups.productPlanning" },
  { id: "during-sprint", labelKey: "scrumHelp.groups.duringSprint" },
  { id: "sprint-completion", labelKey: "scrumHelp.groups.sprintCompletion" },
] as const;

export const SCRUM_HELP_TOPICS: readonly ScrumHelpTopic[] = [
  {
    id: "scrum-overview",
    groupId: "getting-started",
    category: "SCRUM_GUIDE",
    relatedTopicIds: ["scrum-roles", "scrum-events", "scrum-artifacts"],
    content: {
      en: {
        title: "Scrum Overview",
        summary:
          "Scrum is a lightweight framework that helps teams deliver working software in short, focused cycles.",
        whatIsIt:
          "Instead of trying to plan and build an entire semester project all at once, Scrum breaks work into short fixed-length iterations called Sprints (usually 1–2 weeks) so your team ships usable increments regularly.",
        whyItMatters:
          "Working in short cycles lets you test assumptions early, adapt quickly when requirements change, and avoid last-minute integration panic.",
        howWeUseIt:
          "In Scrumify, every Project organizes work into a Product Backlog of PBIs, plans Sprints from top-priority PBIs, tracks daily execution on the Active Sprint board, and closes each Sprint with a Retrospective.",
        example:
          "Sprint 1 delivers login & project creation; Sprint 2 adds backlog & Sprint board instead of waiting until week 12 to test everything together.",
      },
      vi: {
        title: "Tổng quan Scrum",
        summary:
          "Scrum là khung làm việc tinh gọn giúp nhóm phát triển sản phẩm theo từng chu kỳ ngắn và có trọng tâm.",
        whatIsIt:
          "Thay vì lên kế hoạch và làm toàn bộ đồ án cùng lúc, Scrum chia công việc thành các chu kỳ ngắn cố định gọi là Sprint (thường 1–2 tuần) để nhóm liên tục tạo ra phần mềm dùng được.",
        whyItMatters:
          "Làm theo chu kỳ ngắn giúp nhóm kiểm chứng sớm, thích nghi nhanh khi yêu cầu thay đổi và tránh dồn việc vào sát hạn chót.",
        howWeUseIt:
          "Trong Scrumify, mỗi Dự án quản lý Product Backlog gồm các PBI, lên kế hoạch Sprint, theo dõi tiến độ trên bảng Active Sprint và tổng kết bằng Retrospective.",
        example:
          "Sprint 1 hoàn thiện đăng nhập và tạo dự án; Sprint 2 làm Backlog và Sprint Board thay vì đợi đến tuần cuối mới ghép toàn bộ hệ thống.",
      },
    },
  },
  {
    id: "scrum-roles",
    groupId: "getting-started",
    category: "SCRUM_GUIDE",
    relatedTopicIds: ["scrum-overview", "scrum-events", "product-backlog"],
    content: {
      en: {
        title: "Scrum Roles",
        summary:
          "Scrum defines clear accountabilities so everyone knows who prioritizes value, who builds, and who removes blockers.",
        whatIsIt:
          "A Scrum Team has three accountabilities: Product Owner (maximizes product value and orders the backlog), Developers (build the usable increment), and Scrum Master (coaches Scrum practices and helps remove impediments).",
        whyItMatters:
          "Clear ownership prevents duplicated work and ensures someone is always accountable for deciding what matters most next.",
        howWeUseIt:
          "In Scrumify, the Project Owner manages Sprints, Epics, and Retrospective facilitation, while all project members collaborate on PBIs, Tasks, Daily Check-ins, and Reflections.",
        scrumifyNote:
          "Scrumify simplifies team roles into Project Owner and Member so small student teams do not need heavy role overhead.",
        example:
          "The Project Owner orders the backlog before Sprint Planning, and every Member picks up Tasks during the Active Sprint.",
      },
      vi: {
        title: "Vai trò trong Scrum",
        summary:
          "Scrum phân định rõ trách nhiệm để cả nhóm biết ai sắp xếp ưu tiên, ai xây dựng sản phẩm và ai hỗ trợ tháo gỡ vướng mắc.",
        whatIsIt:
          "Một Scrum Team gồm 3 vai trò: Product Owner (tối đa hóa giá trị sản phẩm và sắp xếp backlog), Developers (xây dựng Increment hoàn chỉnh) và Scrum Master (hỗ trợ quy trình Scrum và gỡ bỏ trở ngại).",
        whyItMatters:
          "Phân rõ trách nhiệm giúp tránh làm trùng việc và luôn có người quyết định ưu tiên hợp lý nhất.",
        howWeUseIt:
          "Trong Scrumify, Chủ dự án (Owner) điều phối Sprint, Epic và buổi Retrospective; các Thành viên cùng thực hiện PBI, Task, Daily Check-in và gửi phản hồi.",
        scrumifyNote:
          "Scrumify tinh gọn thành 2 vai trò Owner và Member để phù hợp với các nhóm sinh viên quy mô nhỏ.",
        example:
          "Owner sắp xếp thứ tự PBI trước buổi Sprint Planning, còn từng Member nhận Task để triển khai trong Active Sprint.",
      },
    },
  },
  {
    id: "scrum-events",
    groupId: "getting-started",
    category: "SCRUM_GUIDE",
    relatedTopicIds: [
      "sprint-planning",
      "daily-scrum",
      "sprint-review",
      "sprint-retrospective",
    ],
    content: {
      en: {
        title: "Scrum Events",
        summary:
          "Five timeboxed events create a predictable rhythm for planning, syncing, inspecting, and improving.",
        whatIsIt:
          "The Sprint is the container for four formal events: Sprint Planning, Daily Scrum, Sprint Review, and Sprint Retrospective.",
        whyItMatters:
          "Fixed events replace ad-hoc, endless meetings with predictable checkpoints where the team inspects progress and adapts.",
        howWeUseIt:
          "Use All Sprints to plan and start a Sprint, Active Sprint + Daily Check-in/Note for daily syncs, Sprint Review to verify Done PBIs, and Retrospective before completing the Sprint.",
        example:
          "A 2-week Sprint starts with a 1-hour Sprint Planning, 10-minute daily syncs, and finishes with Review + Retrospective.",
      },
      vi: {
        title: "Các sự kiện Scrum",
        summary:
          "Năm sự kiện giới hạn thời gian tạo nhịp làm việc ổn định cho việc lập kế hoạch, đồng bộ, kiểm tra và cải tiến.",
        whatIsIt:
          "Sprint là sự kiện bao trùm chứa 4 sự kiện chính: Sprint Planning, Daily Scrum, Sprint Review và Sprint Retrospective.",
        whyItMatters:
          "Các mốc cố định giúp thay thế những buổi họp lan man bằng các điểm kiểm tra rõ ràng và hiệu quả.",
        howWeUseIt:
          "Dùng All Sprints để lập kế hoạch và bắt đầu Sprint, Active Sprint + Daily Check-in/Note cho đồng bộ hằng ngày, và Retrospective trước khi hoàn thành Sprint.",
        example:
          "Một Sprint 2 tuần bắt đầu bằng buổi Sprint Planning 1 giờ, trao đổi nhanh 10 phút mỗi ngày và kết thúc bằng Review + Retrospective.",
      },
    },
  },
  {
    id: "scrum-artifacts",
    groupId: "getting-started",
    category: "SCRUM_GUIDE",
    relatedTopicIds: ["product-backlog", "sprint-goal", "increment"],
    content: {
      en: {
        title: "Scrum Artifacts",
        summary:
          "Artifacts represent work or value and give everyone a shared, transparent view of progress.",
        whatIsIt:
          "Scrum defines three artifacts, each with a commitment: Product Backlog (Product Goal), Sprint Backlog (Sprint Goal), and Increment (Definition of Done).",
        whyItMatters:
          "Transparent artifacts ensure teammates and stakeholders look at the same source of truth rather than guessing status.",
        howWeUseIt:
          "All PBIs stores your Product Backlog, Active Sprint holds your Sprint Backlog & Sprint Goal, and Completed PBIs represent your shipped Increment.",
        example:
          "Looking at the Active Sprint board immediately shows which committed PBIs and Tasks are Done versus still in progress.",
      },
      vi: {
        title: "Các tạo tác Scrum",
        summary:
          "Artifacts đại diện cho công việc hoặc giá trị, giúp mọi thành viên nhìn thấy tiến độ minh bạch.",
        whatIsIt:
          "Scrum có 3 artifact gắn với 3 cam kết: Product Backlog (Product Goal), Sprint Backlog (Sprint Goal) và Increment (Definition of Done).",
        whyItMatters:
          "Thông tin minh bạch giúp cả nhóm nhìn chung một nguồn dữ liệu thay vì tự đoán trạng thái của nhau.",
        howWeUseIt:
          "All PBIs là Product Backlog, Active Sprint là Sprint Backlog kèm Sprint Goal, còn các PBI hoàn thành tạo nên Increment.",
        example:
          "Mở bảng Active Sprint là thấy ngay PBI và Task nào đã Done, mục nào đang thực hiện.",
      },
    },
  },
  {
    id: "product-backlog",
    groupId: "product-planning",
    category: "SCRUM_GUIDE",
    relatedTopicIds: ["product-backlog-item", "epics", "sprint-planning"],
    content: {
      en: {
        title: "Product Backlog",
        summary:
          "The single, ordered list of everything your team might build to improve the product.",
        whatIsIt:
          "A living, prioritized list of features, enhancements, and fixes ordered from highest to lowest priority so the most valuable work sits at the top.",
        whyItMatters:
          "A clean, ordered backlog prevents teams from building low-priority polish before core user workflows work.",
        howWeUseIt:
          "Open Product Backlog › All PBIs to create items, assign priority and Story Points, move urgent items to the top, and pull ready items into upcoming Sprints.",
        example:
          "Top of backlog: SCR-18 Student course registration (High, 5 SP) ahead of SCR-24 Export transcript PDF (Low, 2 SP).",
      },
      vi: {
        title: "Product Backlog",
        summary:
          "Danh sách duy nhất được sắp xếp theo độ ưu tiên chứa mọi thứ nhóm có thể xây dựng cho sản phẩm.",
        whatIsIt:
          "Danh sách sống gồm tính năng, cải tiến và sửa lỗi được xếp từ ưu tiên cao đến thấp để việc quan trọng nhất luôn nằm ở trên.",
        whyItMatters:
          "Backlog rõ ràng giúp nhóm tránh làm các chi tiết phụ trước khi luồng chính chạy ổn định.",
        howWeUseIt:
          "Vào Product Backlog › Tất cả PBI để tạo mục mới, gán độ ưu tiên và Story Points, đẩy mục gấp lên đầu và đưa vào Sprint.",
        example:
          "Đầu backlog là SCR-18 Đăng ký môn học (High, 5 SP), phía dưới là SCR-24 Xuất bảng điểm PDF (Low, 2 SP).",
      },
    },
  },
  {
    id: "product-backlog-item",
    groupId: "product-planning",
    category: "SCRUM_GUIDE",
    relatedTopicIds: ["product-backlog", "tasks", "story-points"],
    content: {
      en: {
        title: "Product Backlog Item (PBI)",
        summary:
          "A single user-facing feature, requirement, or fix tracked in the Product Backlog.",
        whatIsIt:
          "Each PBI captures what the user needs and why, along with priority, Story Points, optional Epic grouping, and acceptance criteria.",
        whyItMatters:
          "Framing work around user outcomes keeps technical tasks aligned with real value rather than isolated code changes.",
        howWeUseIt:
          "Create PBIs in All PBIs or Active Sprint, break each PBI into concrete child Tasks, and link related or carry-over PBIs when needed.",
        scrumifyNote:
          "When a Sprint is completed, all DONE PBIs in that Sprint are automatically locked to preserve Sprint history.",
        example:
          "SCR-18: As a student, I want to register for available courses online (5 SP, broken down into 4 child Tasks).",
      },
      vi: {
        title: "Product Backlog Item (PBI)",
        summary:
          "Một tính năng, yêu cầu hoặc đầu việc hướng tới người dùng nằm trong Product Backlog.",
        whatIsIt:
          "Mỗi PBI mô tả người dùng cần gì và tại sao, đi kèm độ ưu tiên, Story Points, Epic (nếu có) và tiêu chí nghiệm thu.",
        whyItMatters:
          "Gắn công việc với kết quả cho người dùng giúp các Task kỹ thuật luôn phục vụ đúng giá trị sản phẩm.",
        howWeUseIt:
          "Tạo PBI trong Tất cả PBI hoặc Active Sprint, chia nhỏ PBI thành các Task con và liên kết các PBI liên quan khi cần.",
        scrumifyNote:
          "Khi hoàn thành Sprint, các PBI ở trạng thái DONE trong Sprint đó sẽ tự động được khóa để bảo toàn lịch sử.",
        example:
          "SCR-18: Sinh viên có thể đăng ký môn học trực tuyến (5 SP, chia thành 4 Task con).",
      },
    },
  },
  {
    id: "epics",
    groupId: "product-planning",
    category: "SCRUMIFY_CONVENTION",
    relatedTopicIds: ["product-backlog", "product-backlog-item"],
    content: {
      en: {
        title: "Epics",
        summary:
          "A lightweight grouping label for organizing related PBIs under a larger theme or milestone.",
        whatIsIt:
          "An Epic is a large initiative or module (such as Authentication or Course Registration) that spans multiple PBIs and possibly multiple Sprints.",
        whyItMatters:
          "Grouping PBIs by Epic makes it easy to track overall progress of a major feature area instead of scanning dozens of ungrouped items.",
        howWeUseIt:
          "Create Epics under Product Backlog › Epics and link PBIs to an Epic from the Epic detail view or PBI properties panel.",
        scrumifyNote:
          "Official Scrum does not mandate Epics; Scrumify provides Epics as an optional organization layer without separate workflow states.",
        example:
          "Epic EPIC-02 (Authentication) groups SCR-10 Login, SCR-11 Token Refresh, and SCR-12 Password Reset.",
      },
      vi: {
        title: "Epics",
        summary:
          "Nhóm gom các PBI có liên quan dưới cùng một chủ đề hoặc phân hệ lớn.",
        whatIsIt:
          "Epic đại diện cho một hạng mục lớn (như Xác thực hoặc Đăng ký môn học) bao gồm nhiều PBI và có thể kéo dài qua nhiều Sprint.",
        whyItMatters:
          "Gom nhóm PBI theo Epic giúp theo dõi tiến độ tổng thể của từng phân hệ thay vì tìm lẻ tẻ từng PBI.",
        howWeUseIt:
          "Tạo Epic tại Product Backlog › Epics và gắn các PBI vào Epic từ trang chi tiết Epic hoặc bảng thuộc tính PBI.",
        scrumifyNote:
          "Scrum Guide không bắt buộc dùng Epic; Scrumify bổ sung Epic như lớp phân loại tùy chọn để nhóm dễ quản lý.",
        example:
          "Epic EPIC-02 (Authentication) gom các PBI SCR-10 Đăng nhập, SCR-11 Refresh Token và SCR-12 Quên mật khẩu.",
      },
    },
  },
  {
    id: "story-points",
    groupId: "product-planning",
    category: "SCRUMIFY_CONVENTION",
    relatedTopicIds: ["product-backlog-item", "sprint-planning"],
    content: {
      en: {
        title: "Story Points",
        summary:
          "A relative estimate of a PBI's effort, complexity, and uncertainty.",
        whatIsIt:
          "Instead of guessing exact hours for an entire feature, Story Points compare how big a PBI is relative to other PBIs (commonly 1, 2, 3, 5, 8, 13).",
        whyItMatters:
          "Relative sizing helps student teams judge how much total work fits into a Sprint without false precision.",
        howWeUseIt:
          "Set Story Points when creating or refining a PBI so Sprint Planning shows total committed points.",
        scrumifyNote:
          "Scrum Guide calls for sizing PBIs without requiring Story Points specifically; Scrumify uses integer Story Points on PBIs and hour estimates on Tasks.",
        example:
          "A simple UI form change = 2 SP; a new OAuth integration with edge-case handling = 8 SP.",
      },
      vi: {
        title: "Story Points",
        summary:
          "Thước đo ước lượng tương đối về độ lớn, độ phức tạp và rủi ro của một PBI.",
        whatIsIt:
          "Thay vì đoán chính xác số giờ cho cả tính năng, Story Points so sánh độ lớn của PBI này với PBI khác (thường theo dãy 1, 2, 3, 5, 8, 13).",
        whyItMatters:
          "Ước lượng tương đối giúp nhóm đánh giá sức chứa hợp lý của một Sprint mà không bị áp lực con số giờ tuyệt đối.",
        howWeUseIt:
          "Nhập Story Points khi tạo hoặc tinh chỉnh PBI để nhìn thấy tổng điểm cam kết trong Sprint Planning.",
        scrumifyNote:
          "Scrum Guide yêu cầu ước lượng độ lớn PBI nhưng không bắt buộc đơn vị; Scrumify dùng Story Points cho PBI và giờ ước tính cho Task.",
        example:
          "Sửa giao diện biểu mẫu đơn giản = 2 SP; tích hợp OAuth mới kèm xử lý lỗi = 8 SP.",
      },
    },
  },
  {
    id: "sprint-planning",
    groupId: "product-planning",
    category: "SCRUM_GUIDE",
    relatedTopicIds: ["sprint-goal", "product-backlog", "active-sprint"],
    content: {
      en: {
        title: "Sprint Planning",
        summary:
          "Where the team aligns on what can be delivered in the upcoming Sprint and defines the Sprint Goal.",
        whatIsIt:
          "At the start of every Sprint, the team selects top-priority PBIs from the Product Backlog, sets a clear Sprint Goal, and plans how to deliver them.",
        whyItMatters:
          "Planning together prevents overcommitting and ensures everyone understands why the selected PBIs matter.",
        howWeUseIt:
          "In All Sprints, create a Planned Sprint, click Plan sprint (or Plan & activate) to set the Sprint Goal and add PBIs, then start the Sprint.",
        example:
          "Sprint 4 Plan: Goal = 'Online course registration'; 3 PBIs (13 SP total) selected from Backlog.",
      },
      vi: {
        title: "Sprint Planning",
        summary:
          "Buổi họp đầu Sprint để cả nhóm thống nhất mục tiêu Sprint và phạm vi công việc cam kết.",
        whatIsIt:
          "Nhóm chọn các PBI ưu tiên cao từ Product Backlog, xác định Sprint Goal rõ ràng và thống nhất cách triển khai.",
        whyItMatters:
          "Lập kế hoạch cùng nhau giúp tránh ôm đồm quá sức và đảm bảo cả nhóm hiểu rõ mục đích của Sprint.",
        howWeUseIt:
          "Tại Tất cả Sprints, tạo Sprint ở trạng thái Planned, bấm Lập kế hoạch để đặt Sprint Goal và thêm PBI, sau đó bắt đầu Sprint.",
        example:
          "Kế hoạch Sprint 4: Mục tiêu 'Đăng ký môn học trực tuyến'; chọn 3 PBI (tổng 13 SP) từ Backlog.",
      },
    },
  },
  {
    id: "sprint-goal",
    groupId: "product-planning",
    category: "SCRUM_GUIDE",
    relatedTopicIds: ["sprint-planning", "active-sprint", "scrum-artifacts"],
    content: {
      en: {
        title: "Sprint Goal",
        summary:
          "The single objective that gives the Sprint a clear, shared direction.",
        whatIsIt:
          "A short statement describing what the Scrum Team wants to achieve during the Sprint—focusing on an outcome rather than just a checklist of tasks.",
        whyItMatters:
          "Without a shared goal, team members can finish separate tasks without delivering a working user capability together.",
        howWeUseIt:
          "Set the Sprint Goal when planning or updating a Sprint. It remains visible at the top of the Active Sprint board so everyone stays aligned.",
        example:
          "Sprint Goal: Allow students to register for available courses online.",
      },
      vi: {
        title: "Sprint Goal",
        summary:
          "Mục tiêu trọng tâm duy nhất định hướng cho toàn bộ công việc trong Sprint.",
        whatIsIt:
          "Một câu mô tả ngắn gọn kết quả mà nhóm muốn đạt được trong Sprint—tập trung vào giá trị mang lại thay vì chỉ đếm số lượng task.",
        whyItMatters:
          "Nếu thiếu mục tiêu chung, các thành viên dễ làm rời rạc từng phần mà không ghép được thành tính năng hoàn chỉnh.",
        howWeUseIt:
          "Nhập Sprint Goal khi lập kế hoạch Sprint. Mục tiêu này luôn hiển thị trên thanh đầu trang Active Sprint.",
        example:
          "Sprint Goal: Cho phép sinh viên đăng ký môn học trực tuyến.",
      },
    },
  },
  {
    id: "active-sprint",
    groupId: "during-sprint",
    category: "SCRUM_GUIDE",
    relatedTopicIds: ["sprint-goal", "tasks", "daily-scrum"],
    content: {
      en: {
        title: "Active Sprint",
        summary:
          "The current timeboxed cycle where your team executes Tasks and delivers the Sprint Goal.",
        whatIsIt:
          "Once a Planned Sprint is started, it becomes the project's Active Sprint—the focused workspace for tracking daily progress.",
        whyItMatters:
          "Keeping only one Sprint active at a time protects the team's focus and makes blockers visible immediately.",
        howWeUseIt:
          "Use the Active Sprint board in Tasks mode or PBIs mode to drag cards across To Do, In Progress, In Review, and Done, filter by member/PBI/Epic, and log work.",
        example:
          "Sprint 4 (Dec 10–24): 5 PBIs committed, 8 of 14 Tasks completed so far.",
      },
      vi: {
        title: "Active Sprint",
        summary:
          "Chu kỳ hiện tại đang chạy nơi nhóm thực thi Task để đạt được Sprint Goal.",
        whatIsIt:
          "Khi Sprint đã lên kế hoạch được bắt đầu, nó trở thành Active Sprint duy nhất của dự án để nhóm theo dõi tiến độ hằng ngày.",
        whyItMatters:
          "Chỉ chạy một Sprint tại một thời điểm giúp nhóm tập trung tối đa và phát hiện sớm các điểm nghẽn.",
        howWeUseIt:
          "Dùng bảng Active Sprint ở chế độ Tasks hoặc PBIs để kéo thẻ qua To Do, In Progress, In Review, Done, lọc theo thành viên/PBI/Epic.",
        example:
          "Sprint 4 (10/12–24/12): cam kết 5 PBI, đã hoàn thành 8/14 Task.",
      },
    },
  },
  {
    id: "tasks",
    groupId: "during-sprint",
    category: "SCRUMIFY_CONVENTION",
    relatedTopicIds: ["product-backlog-item", "active-sprint", "daily-scrum"],
    content: {
      en: {
        title: "Tasks",
        summary:
          "Small, actionable technical steps needed to complete a Product Backlog Item.",
        whatIsIt:
          "While a PBI describes user value, Tasks break that PBI into concrete work items (such as API endpoint, UI form, or unit tests) that one person can finish quickly.",
        whyItMatters:
          "Small tasks make daily progress visible and help teammates spot blockers early instead of discovering them at the end of the Sprint.",
        howWeUseIt:
          "Create Tasks under any unlocked PBI, assign an owner, track checklists, log work hours, and move cards across the Active Sprint board.",
        scrumifyNote:
          "Scrum Guide leaves task breakdown up to Developers; Scrumify structures child Tasks, Work Types, Checklists, and Worklogs under each PBI.",
        example:
          "SCR-18 (Course Registration) → TASK-041: Validate seat capacity API (2h) + TASK-042: Registration form UI (3h).",
      },
      vi: {
        title: "Tasks",
        summary:
          "Các bước triển khai kỹ thuật nhỏ, cụ thể để hoàn thành một PBI.",
        whatIsIt:
          "Trong khi PBI mô tả giá trị người dùng, Task chia nhỏ PBI thành đầu việc cụ thể (viết API, dựng UI, viết test) để một thành viên xử lý nhanh.",
        whyItMatters:
          "Task nhỏ giúp tiến độ mỗi ngày rõ ràng và phát hiện sớm việc bị kẹt thay vì đợi cuối Sprint.",
        howWeUseIt:
          "Tạo Task dưới PBI chưa khóa, gán người thực hiện, thêm checklist, ghi nhận giờ làm (worklog) và kéo trạng thái trên bảng.",
        scrumifyNote:
          "Scrum Guide để nhóm tự do chia nhỏ việc; Scrumify chuẩn hóa thành Task con có Work Type, Checklist và Worklog.",
        example:
          "SCR-18 (Đăng ký môn học) → TASK-041: API kiểm tra sĩ số (2h) + TASK-042: Giao diện đăng ký (3h).",
      },
    },
  },
  {
    id: "daily-scrum",
    groupId: "during-sprint",
    category: "SCRUM_GUIDE",
    relatedTopicIds: ["daily-checkin-note", "active-sprint", "tasks"],
    content: {
      en: {
        title: "Daily Scrum",
        summary:
          "A brief 15-minute daily sync for Developers to inspect progress toward the Sprint Goal and adapt.",
        whatIsIt:
          "Every working day during the Sprint, the team aligns on what moved forward, what each person is tackling next, and any blockers that need help.",
        whyItMatters:
          "For student teams juggling classes and deadlines, a short daily check-in prevents duplicated work and keeps blockers from stalling the Sprint.",
        howWeUseIt:
          "Review your Active Sprint tasks together in 10–15 minutes, use Daily Check-in to update yesterday's tasks, and capture shared meeting notes in Daily Note.",
        example:
          "Yesterday: finished seat validation API. Today: connect enrollment UI. Blocker: waiting for test seed data.",
      },
      vi: {
        title: "Daily Scrum",
        summary:
          "Buổi đồng bộ nhanh 15 phút mỗi ngày để kiểm tra tiến độ hướng tới Sprint Goal và tháo gỡ vướng mắc.",
        whatIsIt:
          "Mỗi ngày trong Sprint, nhóm trao đổi ngắn gọn về việc đã hoàn thành, kế hoạch tiếp theo và các trở ngại cần hỗ trợ.",
        whyItMatters:
          "Với nhóm sinh viên bận lịch học, trao đổi ngắn mỗi ngày giúp tránh làm chồng chéo và xử lý kịp thời các điểm nghẽn.",
        howWeUseIt:
          "Rà nhanh bảng Active Sprint trong 10–15 phút, dùng Daily Check-in để cập nhật task và ghi biên bản chung vào Daily Note.",
        example:
          "Hôm qua: xong API kiểm tra sĩ số. Hôm nay: nối giao diện đăng ký. Vướng mắc: cần thêm dữ liệu mẫu.",
      },
    },
  },
  {
    id: "daily-checkin-note",
    groupId: "during-sprint",
    category: "SCRUMIFY_CONVENTION",
    relatedTopicIds: ["daily-scrum", "active-sprint", "tasks"],
    content: {
      en: {
        title: "Daily Check-in & Daily Note",
        summary:
          "Scrumify's lightweight tools to update your task progress and capture shared meeting notes.",
        whatIsIt:
          "Daily Check-in prompts you once a day during an Active Sprint to review your tasks from yesterday; Daily Note is a shared two-section project notepad (What did we do? / What's next?).",
        whyItMatters:
          "Keeping quick updates inside the workspace stops notes from getting buried in chat threads.",
        howWeUseIt:
          "Complete Daily Check-in when prompted on entering an Active Sprint project, and click the Daily Note icon in the top header anytime to jot down shared meeting notes.",
        scrumifyNote:
          "Daily Check-in and Daily Note are Scrumify workflow conveniences built to support your Daily Scrum habit.",
        example:
          "Open Daily Note from the top bar → type yesterday's wins & today's plan → auto-saves for the whole team.",
      },
      vi: {
        title: "Daily Check-in & Daily Note",
        summary:
          "Công cụ hỗ trợ của Scrumify giúp cập nhật nhanh task cá nhân và lưu ghi chú họp chung.",
        whatIsIt:
          "Daily Check-in nhắc bạn rà soát task hôm qua mỗi ngày khi có Active Sprint; Daily Note là sổ ghi chú dùng chung của dự án (Nhóm đã làm gì? / Bước tiếp theo?).",
        whyItMatters:
          "Lưu ghi chú ngay trong workspace giúp thông tin không bị trôi mất trong tin nhắn chat.",
        howWeUseIt:
          "Hoàn tất Daily Check-in khi được nhắc hoặc bấm biểu tượng Daily Note trên thanh tiêu đề để ghi chép chung bất cứ lúc nào.",
        scrumifyNote:
          "Daily Check-in và Daily Note là tiện ích riêng của Scrumify nhằm hỗ trợ thói quen Daily Scrum.",
        example:
          "Mở Daily Note từ thanh trên cùng → ghi nhanh kết quả và kế hoạch → tự động lưu cho cả nhóm.",
      },
    },
  },
  {
    id: "increment",
    groupId: "sprint-completion",
    category: "SCRUM_GUIDE",
    relatedTopicIds: ["sprint-review", "scrum-artifacts", "product-backlog-item"],
    content: {
      en: {
        title: "Increment",
        summary:
          "A concrete, working step toward the Product Goal that meets the team's Definition of Done.",
        whatIsIt:
          "Every PBI marked Done in a Sprint adds to the usable product Increment—meaning it works end-to-end, is tested, and can be demonstrated.",
        whyItMatters:
          "Counting 'almost finished' code as done hides integration bugs; only genuinely Done work counts as an Increment.",
        howWeUseIt:
          "Move Tasks to Done only after verification, mark the parent PBI as Done, and complete the Sprint so Done PBIs are locked as part of the delivered Increment.",
        example:
          "Course registration works end-to-end in staging with validation and tests passing—ready to demo in Sprint Review.",
      },
      vi: {
        title: "Increment",
        summary:
          "Phần sản phẩm hoàn chỉnh, chạy được thực tế hướng tới Product Goal và đạt Definition of Done.",
        whatIsIt:
          "Mỗi PBI đạt trạng thái Done trong Sprint đóng góp vào Increment dùng được—tức là đã chạy thông suốt, được kiểm thử và sẵn sàng trình diễn.",
        whyItMatters:
          "Coi phần code 'gần xong' là hoàn thành sẽ che giấu lỗi tích hợp; chỉ công việc thật sự Done mới tính vào Increment.",
        howWeUseIt:
          "Chỉ chuyển Task/PBI sang Done sau khi kiểm tra kỹ, sau đó hoàn thành Sprint để chốt các PBI đã giao.",
        example:
          "Luồng đăng ký môn học chạy ổn định từ giao diện đến API kèm unit test—sẵn sàng demo trong Sprint Review.",
      },
    },
  },
  {
    id: "sprint-review",
    groupId: "sprint-completion",
    category: "SCRUM_GUIDE",
    relatedTopicIds: ["increment", "sprint-retrospective", "product-backlog"],
    content: {
      en: {
        title: "Sprint Review",
        summary:
          "Inspect the Sprint outcome with teammates or instructors and adapt the Product Backlog.",
        whatIsIt:
          "Held near the end of the Sprint, the team demonstrates what was completed (Done PBIs) and gathers feedback on what to build or adjust next.",
        whyItMatters:
          "Getting feedback on real working software surfaces misunderstandings early while there is still time to adjust the backlog.",
        howWeUseIt:
          "Review Done PBIs in the Active Sprint or All Sprints view, demo the working features, and add any follow-up ideas or linked carry-over PBIs to the Product Backlog.",
        example:
          "After demoing Course Registration, the instructor suggests showing waitlist count—added as a new PBI for Sprint 5.",
      },
      vi: {
        title: "Sprint Review",
        summary:
          "Buổi kiểm tra kết quả Sprint và điều chỉnh Product Backlog dựa trên phản hồi thực tế.",
        whatIsIt:
          "Diễn ra vào cuối Sprint, nhóm trình diễn những gì đã hoàn thành (PBI Done) và nhận góp ý cho hướng đi tiếp theo.",
        whyItMatters:
          "Nhận phản hồi trên phần mềm chạy thật giúp phát hiện lệch yêu cầu sớm khi vẫn còn thời gian điều chỉnh backlog.",
        howWeUseIt:
          "Xem lại các PBI Done trong Active Sprint hoặc All Sprints, demo sản phẩm và thêm các đề xuất mới vào Product Backlog.",
        example:
          "Sau khi demo Đăng ký môn học, giảng viên góp ý hiển thị số lượng chờ—nhóm tạo PBI mới cho Sprint 5.",
      },
    },
  },
  {
    id: "sprint-retrospective",
    groupId: "sprint-completion",
    category: "SCRUM_GUIDE",
    relatedTopicIds: ["sprint-review", "active-sprint", "daily-scrum"],
    content: {
      en: {
        title: "Sprint Retrospective",
        summary:
          "A safe space for the team to reflect on how they worked together and commit to concrete improvements.",
        whatIsIt:
          "The final event of a Sprint where the team discusses what went well, what needs improvement, and creates actionable improvements for the next Sprint.",
        whyItMatters:
          "Without reflection, teams repeat the same bottlenecks (late PR reviews, unclear tasks) Sprint after Sprint.",
        howWeUseIt:
          "Each member submits an anonymous reflection via + New › Retro feedback (required before completing an Active Sprint). The Project Owner then reviews grouped reflections and defines Action Items.",
        scrumifyNote:
          "Scrumify enforces anonymous member reflections before completing an Active Sprint and tracks resulting Action Items across Sprints.",
        example:
          "Improvement: 'PR reviews piled up before freeze' → Action Item: 'Review PRs within 24h (Owner: Alex)'.",
      },
      vi: {
        title: "Sprint Retrospective",
        summary:
          "Không gian an toàn để cả nhóm nhìn lại cách phối hợp và cam kết cải thiện ở Sprint tiếp theo.",
        whatIsIt:
          "Sự kiện cuối cùng của Sprint để nhóm trao đổi điều đã làm tốt, điều cần cải thiện và tạo các Action Items cụ thể.",
        whyItMatters:
          "Nếu không nhìn lại, nhóm rất dễ lặp lại cùng một vấn đề (review PR trễ, task thiếu rõ ràng) qua nhiều Sprint.",
        howWeUseIt:
          "Mỗi thành viên gửi phản hồi ẩn danh qua + Mới › Phản hồi Retro (bắt buộc trước khi hoàn thành Active Sprint), sau đó Owner tổng hợp và tạo Action Items.",
        scrumifyNote:
          "Scrumify yêu cầu tất cả thành viên gửi phản hồi ẩn danh trước khi hoàn thành Active Sprint và lưu Action Items xuyên suốt các Sprint.",
        example:
          "Điểm cần cải thiện: 'PR dồn sát giờ đóng Sprint' → Action Item: 'Review PR trong vòng 24h'.",
      },
    },
  },
];

export const SCRUM_HELP_TOPICS_BY_ID: Record<ScrumHelpTopicId, ScrumHelpTopic> =
  Object.fromEntries(
    SCRUM_HELP_TOPICS.map((topic) => [topic.id, topic]),
  ) as Record<ScrumHelpTopicId, ScrumHelpTopic>;
