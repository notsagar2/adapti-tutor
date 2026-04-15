import dotenv from 'dotenv';
import { resolve } from 'path';
dotenv.config({ path: resolve(__dirname, '../.env') });

import { GoogleGenerativeAI } from '@google/generative-ai';

(async () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error('❌ API Key missing');
        process.exit(1);
    }

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
        const data = await response.json();
        console.log('✅ Billing is working! Here are the models you can use:');
        const generateContentModels = data.models.filter((m: any) => m.supportedGenerationMethods.includes('generateContent'));
        for (const m of generateContentModels) {
            console.log(`- ${m.name.replace('models/', '')}`);
        }

        // Pick the first available flash model to test
        const flashModelName = generateContentModels.find((m: any) => m.name.includes('flash'))?.name.replace('models/', '');

        if (flashModelName) {
            console.log(`\n🔄 Testing automatically selected model: ${flashModelName}...`);
            const genAI = new GoogleGenerativeAI(apiKey);
            const model = genAI.getGenerativeModel({ model: flashModelName });
            const result = await model.generateContent('Say "Adapti-Tutor is alive!" in one line.');
            console.log(`✅ Success! Response: ${result.response.text().trim()}`);
        } else {
            console.log('\n❌ No flash models found to test.');
        }
    } catch (err: any) {
        console.error('❌ Failed:', err.message);
    }
})();
