import '@testing-library/jest-dom';
import { TextEncoder, TextDecoder } from 'util';

// jsdom (CRA 5) lacks these; react-router v7 needs them.
global.TextEncoder = global.TextEncoder || TextEncoder;
global.TextDecoder = global.TextDecoder || TextDecoder;
