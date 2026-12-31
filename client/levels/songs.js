import parade from "./songs/parade.js";
import shanty from "./songs/shanty.js";
import temple from "./songs/temple.js";
import express from "./songs/express.js";
import drill from "./songs/drill.js";
import circus from "./songs/circus.js";
import clock from "./songs/clock.js";
import finale from "./songs/finale.js";

export const SONGS = Object.fromEntries(Object.entries({ parade, shanty, temple, express, drill, circus, clock, finale }).filter(([, song]) => song));
