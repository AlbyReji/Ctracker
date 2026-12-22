import { StudyDay } from '../types';

export interface DayContentLink {
  linkedTopicIds?: string[];
  linkedPracticeIds?: string[];
  linkedDsaIds?: string[];
  linkedProjectId?: string;
  linkedAssessmentId?: string;
  block3TopicAppend?: string;
}

export const SCHEDULE_DAY_LINKS: Record<number, DayContentLink> = {
  // Week 1: Python Fundamentals + Arrays / Two Pointers / Sliding Window
  1: {
    linkedTopicIds: ['py-m02-t01', 'py-m02-t09', 'py-m03-t09', 'py-m04-t06'],
    linkedPracticeIds: ['prob-cond-01', 'prob-cond-02', 'prob-dict-01', 'prob-dict-02'],
    linkedDsaIds: ['dsa-01', 'dsa-03', 'dsa-06'],
    linkedAssessmentId: 'assess-beg-basics',
  },
  2: {
    linkedTopicIds: ['py-m05-t01', 'py-m05-t08', 'py-m10-t09', 'py-m20-t02', 'py-m20-t03'],
    linkedPracticeIds: ['prob-loop-01', 'prob-loop-04', 'prob-dict-03', 'prob-dict-04', 'prob-dict-07'],
    linkedDsaIds: ['dsa-06'],
    linkedAssessmentId: 'assess-beg-loops',
  },
  3: {
    linkedTopicIds: ['py-m06-t03', 'py-m06-t07', 'py-m07-t06', 'py-m07-t11'],
    linkedPracticeIds: ['prob-arr-11', 'prob-dict-06'],
    linkedDsaIds: ['dsa-04', 'dsa-16'],
  },
  4: {
    linkedTopicIds: ['py-m06-t12', 'py-m08-t04', 'py-m09-t04', 'py-m24-t04', 'py-m24-t08'],
    linkedPracticeIds: ['prob-str-02', 'prob-arr-13'],
    linkedDsaIds: ['dsa-05', 'dsa-14'],
    linkedAssessmentId: 'assess-beg-strings-lists',
  },
  5: {
    linkedTopicIds: ['py-m12-t15', 'py-m12-t18', 'py-m13-t07', 'py-m19-t11'],
    linkedPracticeIds: ['prob-arr-12', 'prob-oop-06'],
    linkedDsaIds: ['dsa-14'],
    linkedAssessmentId: 'assess-beg-oop',
  },
  6: {
    linkedTopicIds: ['py-m14-t05', 'py-m14-t09', 'py-m25-t05', 'py-m25-t07'],
    linkedPracticeIds: ['prob-arr-08', 'prob-str-14', 'prob-arr-17'],
    linkedDsaIds: ['dsa-15'],
    linkedProjectId: 'proj-beg-06',
  },
  7: {
    linkedTopicIds: ['py-m22-t04', 'py-m22-t05'],
    linkedPracticeIds: ['prob-oop-01', 'prob-oop-10'],
    linkedAssessmentId: 'assess-level-beginner',
  },

  // Week 2: Stacks, Binary Search, Linked Lists + Intermediate Python
  8: {
    linkedTopicIds: ['py-m07-t05', 'py-m19-t15', 'py-m22-t10'],
    linkedPracticeIds: ['prob-str-15', 'prob-oop-03', 'prob-oop-04'],
    linkedDsaIds: ['dsa-18'],
  },
  9: {
    linkedTopicIds: ['py-m18-t03', 'py-m18-t07', 'py-m19-t16', 'py-m23-t04', 'py-m23-t05'],
    linkedPracticeIds: ['prob-rec-09', 'prob-rec-10'],
    linkedDsaIds: ['dsa-18'],
  },
  10: {
    linkedTopicIds: ['py-m20-t16', 'py-m23-t13', 'py-m23-t14', 'py-m23-t18'],
    linkedPracticeIds: ['prob-arr-10', 'prob-rec-05'],
    linkedDsaIds: ['dsa-08'],
  },
  11: {
    linkedTopicIds: ['py-m17-t01', 'py-m17-t05', 'py-m23-t19'],
    linkedPracticeIds: ['prob-arr-04'],
    linkedDsaIds: ['dsa-08'],
  },
  12: {
    linkedTopicIds: ['py-m19-t05', 'py-m19-t09', 'py-m24-t01'],
    linkedPracticeIds: ['prob-oop-08', 'prob-oop-09'],
    linkedDsaIds: ['dsa-20'],
  },
  13: {
    linkedTopicIds: ['py-m21-t04', 'py-m21-t06', 'py-m21-t08'],
    linkedDsaIds: ['dsa-20'],
    linkedProjectId: 'proj-int-01',
  },
  14: {
    linkedTopicIds: ['py-m21-t09', 'py-m21-t11'],
    linkedAssessmentId: 'assess-level-intermediate',
  },

  // Week 3: Trees, Heaps, Stdlib & SQL
  15: {
    linkedTopicIds: ['py-m11-t12', 'py-m15-t04'],
    linkedPracticeIds: ['prob-rec-01', 'prob-rec-04'],
    linkedDsaIds: ['dsa-17', 'dsa-21'],
  },
  16: {
    linkedTopicIds: ['py-m15-t06', 'py-m15-t07', 'py-m20-t13'],
    linkedDsaIds: ['dsa-21'],
  },
  17: {
    linkedTopicIds: ['py-m20-t04', 'py-m20-t14'],
    linkedDsaIds: ['dsa-19', 'dsa-22', 'dsa-25'],
  },
  18: {
    linkedTopicIds: ['py-m20-t15'],
    linkedDsaIds: ['dsa-23'],
    linkedProjectId: 'proj-int-02',
  },
  19: {
    linkedTopicIds: ['py-m20-t07', 'py-m20-t09'],
    linkedDsaIds: ['dsa-23'],
  },
  20: {
    linkedTopicIds: ['py-m19-t12', 'py-m19-t13', 'py-m19-t14'],
    linkedProjectId: 'proj-int-05',
  },
  21: {
    linkedTopicIds: ['py-m25-t12'],
    linkedDsaIds: ['dsa-21', 'dsa-23'],
  },

  // Week 4: Graphs, Intervals & Advanced Python Internals
  22: {
    linkedTopicIds: ['py-m20-t03', 'py-m22-t01'],
    linkedDsaIds: ['dsa-24', 'dsa-25', 'dsa-26'],
  },
  23: {
    linkedTopicIds: ['py-m22-t06', 'py-m22-t07'],
    linkedDsaIds: ['dsa-25', 'dsa-26'],
  },
  24: {
    linkedTopicIds: ['py-m22-t08', 'py-m22-t09'],
    linkedPracticeIds: ['prob-arr-19'],
    linkedDsaIds: ['dsa-24', 'dsa-28'],
  },
  25: {
    linkedTopicIds: ['py-m22-t11', 'py-m22-t12'],
    linkedDsaIds: ['dsa-28'],
    linkedProjectId: 'proj-int-03',
  },
  26: {
    linkedTopicIds: ['py-m23-t01', 'py-m23-t02', 'py-m23-t03'],
    linkedDsaIds: ['dsa-25', 'dsa-26'],
  },
  27: {
    linkedTopicIds: ['py-m23-t06', 'py-m23-t07', 'py-m23-t08'],
    linkedProjectId: 'proj-adv-03',
  },
  28: {
    linkedTopicIds: ['py-m23-t09', 'py-m23-t10', 'py-m23-t11'],
    linkedAssessmentId: 'assess-level-advanced',
  },

  // Week 5: DP, Backtracking, FastAPI & Asyncio
  29: {
    linkedTopicIds: ['py-m20-t06', 'py-m23-t15'],
    linkedPracticeIds: ['prob-rec-02', 'prob-rec-06'],
    linkedDsaIds: ['dsa-29'],
  },
  30: {
    linkedTopicIds: ['py-m23-t16', 'py-m23-t17'],
    linkedDsaIds: ['dsa-29'],
  },
  31: {
    linkedTopicIds: ['py-m24-t02', 'py-m24-t03'],
    linkedPracticeIds: ['prob-rec-07'],
    linkedDsaIds: ['dsa-27'],
    linkedProjectId: 'proj-adv-01',
  },
  32: {
    linkedTopicIds: ['py-m24-t05', 'py-m24-t06', 'py-m24-t07'],
    linkedDsaIds: ['dsa-27'],
  },
  33: {
    linkedTopicIds: ['py-m24-t09', 'py-m24-t10', 'py-m24-t11'],
    linkedProjectId: 'proj-adv-04',
  },
  34: {
    linkedTopicIds: ['py-m24-t12', 'py-m24-t13', 'py-m24-t14'],
  },
  35: {
    linkedTopicIds: ['py-m25-t08', 'py-m25-t09'],
  },

  // Week 6: Greedy, Caching, Sorting & Production Python
  36: {
    linkedTopicIds: ['py-m25-t01', 'py-m25-t02', 'py-m25-t03'],
    linkedDsaIds: ['dsa-09', 'dsa-10', 'dsa-11', 'dsa-12', 'dsa-13'],
  },
  37: {
    linkedTopicIds: ['py-m25-t04', 'py-m25-t06'],
    linkedDsaIds: ['dsa-28'],
    linkedProjectId: 'proj-adv-05',
  },
  38: {
    linkedTopicIds: ['py-m25-t10', 'py-m25-t11'],
    linkedProjectId: 'proj-adv-02',
  },
  39: {
    linkedTopicIds: ['py-m25-t13', 'py-m25-t14'],
  },
  40: {
    linkedTopicIds: ['py-m18-t04', 'py-m18-t08'],
  },
  41: {
    linkedTopicIds: ['py-m17-t08', 'py-m17-t09', 'py-m17-t10'],
  },
  42: {
    linkedAssessmentId: 'assess-level-intermediate',
  },

  // Week 7: Interview Mode, Full Mocks & Production Hardening
  43: { linkedTopicIds: ['py-m22-t10', 'py-m23-t19'], linkedDsaIds: ['dsa-29'] },
  44: { linkedTopicIds: ['py-m24-t03', 'py-m25-t12'] },
  45: { linkedTopicIds: ['py-m21-t08', 'py-m21-t10'] },
  46: { linkedTopicIds: ['py-m19-t11', 'py-m19-t12'] },
  47: { linkedTopicIds: ['py-m20-t15', 'py-m20-t16'] },
  48: { linkedTopicIds: ['py-m25-t13'] },
  49: { linkedAssessmentId: 'assess-level-advanced' },

  // Week 8: Consolidation & Final Rehearsal
  50: { linkedTopicIds: ['py-m06-t12', 'py-m06-t13'], linkedDsaIds: ['dsa-14', 'dsa-15'] },
  51: { linkedTopicIds: ['py-m10-t09', 'py-m10-t10'], linkedDsaIds: ['dsa-06'] },
  52: { linkedTopicIds: ['py-m18-t07', 'py-m17-t05'], linkedDsaIds: ['dsa-21', 'dsa-25'] },
  53: { linkedTopicIds: ['py-m22-t10', 'py-m23-t01'], linkedDsaIds: ['dsa-29'] },
  54: { linkedTopicIds: ['py-m24-t08', 'py-m25-t12'] },
  55: { linkedAssessmentId: 'assess-level-advanced' },
  56: { linkedAssessmentId: 'assess-level-beginner' },
};

export function enrichScheduleDays(days: StudyDay[]): StudyDay[] {
  return days.map((day) => {
    const link = SCHEDULE_DAY_LINKS[day.day];
    if (!link) return day;
    return {
      ...day,
      linkedTopicIds: link.linkedTopicIds,
      linkedPracticeIds: link.linkedPracticeIds,
      linkedDsaIds: link.linkedDsaIds,
      linkedProjectId: link.linkedProjectId,
      linkedAssessmentId: link.linkedAssessmentId,
    };
  });
}
