// Questions about where Mohamed studied. Answered locally by Hamo, without calling the worker.
// "درس" covers "فين درس؟" and "بيدرس ايه؟"; "دراس" covers "دراسته".
export const EDUCATION_RE = /(educat|degree|universit|gpa|study|studied|school|دراس|درس|جامعة|تعليم|اتعلم فين)/;

// "Where did he study?" asked in Arabic, in any word order. Only these questions skip the worker.
export const EDUCATION_ASK_RE = /((فين|وين|أين|اين).*(درس|دراس|اتعلم|تعلم))|((درس|دراس|اتعلم|تعلم).*(فين|وين|أين|اين))/;
