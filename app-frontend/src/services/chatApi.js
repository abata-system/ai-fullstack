export const sendChat = async (message) => {
    await new Promise((resolve) => setTimeout(resolve, 700));
    return 'Maaf, asisten AI belum tersambung. Ini masih jawaban contoh.';
};