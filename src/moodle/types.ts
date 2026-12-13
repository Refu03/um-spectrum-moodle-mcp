/**
 * Type definitions for Moodle Web Services REST API responses.
 * Based on official Moodle External API schemas.
 */

export interface MoodleSiteFunction {
  name: string;
  version: string;
}

export interface MoodleSiteInfo {
  sitename: string;
  username: string;
  firstname: string;
  lastname: string;
  fullname: string;
  lang: string;
  userid: number;
  siteurl: string;
  userpictureurl?: string;
  functions: MoodleSiteFunction[];
  downloadfiles?: number;
  uploadfiles?: number;
  release?: string;
  version?: string;
  mobilecssurl?: string;
  usercanmanageownfiles?: boolean;
  userquota?: number;
  usermaxuploadfilesize?: number;
  userhomepage?: number;
  sitecalendartype?: string;
  usercalendartype?: string;
  theme?: string;
  limitconcurrentlogins?: number;
}

export interface MoodleCourse {
  id: number;
  shortname: string;
  fullname: string;
  displayname?: string;
  enrolledusercount?: number;
  idnumber?: string;
  visible?: number;
  summary?: string;
  summaryformat?: number;
  format?: string;
  showgrades?: boolean;
  lang?: string;
  enablecompletion?: boolean;
  completionhascriteria?: boolean;
  completionusertracked?: boolean;
  category?: number;
  progress?: number | null;
  completed?: boolean;
  startdate?: number;
  enddate?: number;
  marker?: number;
  lastaccess?: number;
  isfavourite?: boolean;
  hidden?: boolean;
  overviewfiles?: MoodleFile[];
}

export interface MoodleFile {
  filename: string;
  filepath: string;
  filesize: number;
  fileurl: string;
  timemodified?: number;
  mimetype?: string;
  isexternalfile?: boolean;
  repositorytype?: string;
}

export interface MoodleModuleContent {
  type: string;
  filename: string;
  filepath: string;
  filesize: number;
  fileurl?: string;
  content?: string;
  timecreated?: number;
  timemodified?: number;
  sortorder?: number;
  mimetype?: string;
  isexternalfile?: boolean;
  userid?: number;
  author?: string;
  license?: string;
}

export interface MoodleActivityDate {
  label: string;
  timestamp: number;
  dataid?: string;
}

export interface MoodleCompletionData {
  state: number;
  timecompleted?: number;
  overrideby?: number | null;
  valueused?: boolean;
  hascompletion?: boolean;
  isautomatic?: boolean;
  istrackeduser?: boolean;
  uservisible?: boolean;
}

export interface MoodleCourseModule {
  id: number;
  url?: string;
  name: string;
  instance?: number;
  contextid?: number;
  description?: string;
  visible?: number;
  uservisible?: boolean;
  availabilityinfo?: string;
  visibleoncoursepage?: number;
  modicon?: string;
  modname: string;
  modplural?: string;
  availability?: string;
  indent?: number;
  onclick?: string;
  afterlink?: string;
  customdata?: string;
  noviewlink?: boolean;
  completion?: number;
  completiondata?: MoodleCompletionData;
  dates?: MoodleActivityDate[];
  contents?: MoodleModuleContent[];
}

export interface MoodleCourseSection {
  id: number;
  name: string;
  visible?: number;
  summary?: string;
  summaryformat?: number;
  section: number;
  hiddenbynumsections?: number;
  uservisible?: boolean;
  availabilityinfo?: string;
  modules: MoodleCourseModule[];
}

export interface MoodleAssignment {
  id: number;
  cmid: number;
  course: number;
  name: string;
  nosubmissions?: number;
  submissiondrafts?: number;
  sendnotifications?: number;
  sendlatenotifications?: number;
  sendstudentnotifications?: number;
  duedate: number;
  allowsubmissionsfromdate: number;
  grade: number;
  timemodified?: number;
  completionsubmit?: number;
  cutoffdate: number;
  gradingduedate?: number;
  teamsubmission?: number;
  requireallteammemberssubmit?: number;
  blindmarking?: number;
  hidegrader?: number;
  revealidentities?: number;
  attemptreopenmethod?: string;
  maxattempts?: number;
  markingworkflow?: number;
  markingallocation?: number;
  intro?: string;
  introformat?: number;
  introattachments?: MoodleFile[];
  activity?: string;
  activityformat?: number;
  activityattachments?: MoodleFile[];
}

export interface MoodleAssignmentCourse {
  id: number;
  fullname: string;
  shortname: string;
  timemodified?: number;
  assignments: MoodleAssignment[];
}

export interface MoodleAssignmentsResponse {
  courses: MoodleAssignmentCourse[];
  warnings?: MoodleWarning[];
}

export interface MoodleSubmissionStatusResponse {
  gradingsummary?: {
    participantcount?: number;
    submissiondraftscount?: number;
    submissionsenabled?: boolean;
    submissionssubmittedcount?: number;
    submissionsneedgradingcount?: number;
    warnofungroupedusers?: string;
  };
  lastattempt?: {
    submission?: {
      id: number;
      userid: number;
      attemptnumber: number;
      timecreated: number;
      timemodified: number;
      status: string;
      groupid?: number;
      gradingstatus?: string;
    };
    locked?: boolean;
    graded?: boolean;
    canedit?: boolean;
    cansubmit?: boolean;
    extensionduedate?: number | null;
    blindmarking?: boolean;
  };
  feedback?: {
    grade?: {
      id: number;
      assignment: number;
      userid: number;
      attemptnumber: number;
      timecreated: number;
      timemodified: number;
      grader: number;
      grade: string;
    };
    gradefordisplay?: string;
    gradeddate?: number;
    plugins?: Array<{
      type: string;
      name: string;
      editorfields?: Array<{
        name: string;
        description: string;
        text: string;
        format: number;
      }>;
    }>;
  };
  warnings?: MoodleWarning[];
}

export interface MoodleQuiz {
  id: number;
  course: number;
  coursemodule: number;
  name: string;
  intro?: string;
  introformat?: number;
  timeopen?: number;
  timeclose?: number;
  timelimit?: number;
  overduehandling?: string;
  graceperiod?: number;
  preferredbehaviour?: string;
  attempts?: number;
  grademethod?: number;
  decimalpoints?: number;
  questiondecimalpoints?: number;
  sumgrades?: number;
  grade?: number;
  hasfeedback?: number;
  section?: number;
  visible?: number;
  groupmode?: number;
  groupingid?: number;
}

export interface MoodleQuizzesResponse {
  quizzes: MoodleQuiz[];
  warnings?: MoodleWarning[];
}

export interface MoodleQuizBestGradeResponse {
  hasgrade: boolean;
  grade?: number;
  warnings?: MoodleWarning[];
}

export interface MoodleGradeItem {
  id: number;
  itemname: string | null;
  itemtype: string;
  itemmodule: string | null;
  iteminstance: number | null;
  itemnumber: number | null;
  idnumber: string | null;
  categoryid: number | null;
  outcomeid: number | null;
  scaleid: number | null;
  locked: boolean;
  cmid?: number;
  weightraw?: number;
  weightformatted?: string;
  status?: string;
  graderaw?: number | null;
  gradedatesubmitted?: number | null;
  gradedategraded?: number | null;
  gradehiddenbydate?: boolean;
  gradeishidden?: boolean;
  gradeislocked?: boolean;
  gradeoverridden?: boolean;
  gradeformatted?: string;
  grademin?: number;
  grademax?: number;
  rangeformatted?: string;
  percentageformatted?: string;
  feedback?: string;
  feedbackformat?: number;
}

export interface MoodleUserGrade {
  courseid: number;
  courseidnumber?: string;
  userid: number;
  userfullname?: string;
  maxdepth?: number;
  gradeitems: MoodleGradeItem[];
}

export interface MoodleGradeItemsResponse {
  usergrades: MoodleUserGrade[];
  warnings?: MoodleWarning[];
}

export interface MoodleOverviewCourseGrade {
  courseid: number;
  grade: string | null;
  rawgrade: string | null;
  rank?: number;
}

export interface MoodleOverviewGradesResponse {
  grades: MoodleOverviewCourseGrade[];
  warnings?: MoodleWarning[];
}

export interface MoodleCalendarEvent {
  id: number;
  name: string;
  description?: string;
  format?: number;
  courseid?: number;
  categoryid?: number;
  groupid?: number;
  userid?: number;
  repeatid?: number;
  modulename?: string;
  instance?: number;
  eventtype: string;
  timestart: number;
  timeduration: number;
  timesort?: number;
  visible?: number;
  timemodified?: number;
  url?: string;
  course?: {
    id: number;
    fullname: string;
    shortname: string;
    viewurl?: string;
  };
  action?: {
    name: string;
    url: string;
    itemcount: number;
    actionable: boolean;
  };
}

export interface MoodleCalendarEventsResponse {
  events: MoodleCalendarEvent[];
  warnings?: MoodleWarning[];
}

export interface MoodleActionEventsResponse {
  events: MoodleCalendarEvent[];
  firstid?: number;
  lastid?: number;
}

export interface MoodleForum {
  id: number;
  course: number;
  type: string;
  name: string;
  intro?: string;
  introformat?: number;
  duedate?: number;
  cutoffdate?: number;
  cmid: number;
  numdiscussions?: number;
}

export interface MoodleForumDiscussion {
  id: number;
  name: string;
  groupid?: number;
  timemodified: number;
  usermodified?: number;
  timestart?: number;
  timeend?: number;
  discussion: number;
  parent?: number;
  userid?: number;
  created: number;
  modified: number;
  mailed?: number;
  subject: string;
  message: string;
  messageformat?: number;
  pinned?: boolean;
  locked?: boolean;
  userfullname?: string;
  numreplies?: number;
}

export interface MoodleForumDiscussionsResponse {
  discussions: MoodleForumDiscussion[];
  warnings?: MoodleWarning[];
}

export interface MoodleForumPost {
  id: number;
  subject: string;
  replysubject?: string;
  message: string;
  messageformat?: number;
  author?: {
    id: number;
    fullname: string;
  };
  discussionid: number;
  parentid?: number;
  hasparent?: boolean;
  timecreated: number;
  timemodified?: number;
  unread?: boolean;
  isdeleted?: boolean;
}

export interface MoodleForumPostsResponse {
  posts: MoodleForumPost[];
  forumid?: number;
  courseid?: number;
  warnings?: MoodleWarning[];
}

export interface MoodleCompletionStatus {
  cmid: number;
  modname: string;
  instance: number;
  state: number;
  timecompleted: number;
  tracking: number;
  overrideby?: number | null;
  valueused?: boolean;
}

export interface MoodleActivitiesCompletionResponse {
  statuses: MoodleCompletionStatus[];
  warnings?: MoodleWarning[];
}

export interface MoodleWarning {
  item?: string;
  itemid?: number;
  warningcode: string;
  message: string;
}
