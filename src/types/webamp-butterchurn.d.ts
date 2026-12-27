declare module 'webamp/butterchurn' {
  import WebampBase from 'webamp';
  export * from 'webamp';
  export default WebampBase;
}

declare module 'butterchurn-presets' {
  const butterchurnPresets: {
    getPresets(): Record<string, Record<string, unknown>>;
  };
  export default butterchurnPresets;
}
