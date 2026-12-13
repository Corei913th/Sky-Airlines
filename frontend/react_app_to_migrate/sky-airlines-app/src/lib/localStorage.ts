import { STORAGE_KEY_NAME } from "@/constants/app.constants";

/* eslint-disable @typescript-eslint/no-explicit-any */
const { localStorage } = window;

const prefix = `${STORAGE_KEY_NAME}-`;

const exist = (key: string) => {
  if (localStorage.getItem(prefix + key) && localStorage.getItem(prefix + key) !== "undefined") {
    return true;
  }
  return false;
};

const getJson = <T = object>(key: string): T | null => {
  if (exist(key)) {
    return JSON.parse(localStorage.getItem(prefix + key) || "{}");
  }
  return null;
};

const setJson = (key: string, data: any) => {
  localStorage.setItem(prefix + key, JSON.stringify(data));
};

const get = <T = string>(key: string): T | null => {
  if (exist(key)) {
    return localStorage.getItem(prefix + key) as T;
  }
  return null;
};

const set = (key: string, data: any) => {
  localStorage.setItem(prefix + key, data);
};

const remove = (key: string) => {
  localStorage.removeItem(prefix + key);
};

const clear = () => {
  localStorage.clear();
};

export default {
  exist,
  setJson,
  getJson,
  set,
  get,
  remove,
  clear,
};
