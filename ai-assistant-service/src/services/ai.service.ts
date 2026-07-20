// AI Service - Business Logic

import { IConsultation, IPrediction, ITroubleshootingGuide, IConsultRequest, IPredictRequest } from '../models/ai.model';
import { ApiError } from '../utils/errors';

const chatHistory = new Map<string, IConsultation[]>();
const generateId = (): string => `consult_${Date.now()}`;

const troubleshootingGuides: Record<string, ITroubleshootingGuide> = {
    hardware: {
        type: 'hardware',
        title: 'Hardware Troubleshooting',
        steps: [
            'Check physical connections',
            'Reseat components',
            'Check for dust/debris',
            'Monitor temperatures',
            'Test with known good parts',
            'Replace faulty hardware',
        ],
    },
    software: {
        type: 'software',
        title: 'Software Troubleshooting',
        steps: [
            'Check error logs',
            'Verify permissions',
            'Clear cache/temp files',
            'Update drivers',
            'Reinstall application',
            'Restore from backup',
        ],
    },
    network: {
        type: 'network',
        title: 'Network Troubleshooting',
        steps: [
            'Check cable connections',
            'Restart network equipment',
            'Verify IP configuration',
            'Check firewall rules',
            'Test network connectivity',
            'Contact network team',
        ],
    },
};

export class AIService {
    static async getConsultation(req: IConsultRequest, userId: string): Promise<IConsultation> {
        if (!req.deviceId || !req.issue) {
            throw new ApiError(400, 'BAD_REQUEST', 'Device ID and issue required');
        }

        const consultation: IConsultation = {
            id: generateId(),
            deviceId: req.deviceId,
            issue: req.issue,
            recommendation: `Based on the issue "${req.issue}", here are recommended steps:\n
1. Diagnose the root cause\n
2. Review maintenance history if available\n
3. Apply appropriate fixes\n
4. Test the solution\n
5. Document the resolution\n\n
Consider using Gemini AI for advanced recommendations.`,
            timestamp: new Date(),
        };

        if (!chatHistory.has(userId)) {
            chatHistory.set(userId, []);
        }
        chatHistory.get(userId)!.push(consultation);
        return consultation;
    }

    static getPrediction(req: IPredictRequest): IPrediction {
        if (!req.deviceId) {
            throw new ApiError(400, 'BAD_REQUEST', 'Device ID required');
        }

        const prediction: IPrediction = {
            deviceId: req.deviceId,
            riskLevel: 'MEDIUM',
            predictedIssues: ['Potential hardware degradation', 'Maintenance overdue'],
            recommendedAction: 'Schedule preventive maintenance',
            confidence: 0.78,
        };

        return prediction;
    }

    static getChatHistory(userId: string): { consultations: IConsultation[]; total: number } {
        const consultations = chatHistory.get(userId) || [];
        return { consultations, total: consultations.length };
    }

    static getTroubleshootingGuide(issueType: string): ITroubleshootingGuide {
        const guide = troubleshootingGuides[issueType.toLowerCase()];
        if (!guide) {
            return {
                type: 'generic',
                title: 'General Troubleshooting',
                steps: [
                    'Identify the problem clearly',
                    'Check logs and error messages',
                    'Isolate the issue',
                    'Test potential solutions',
                    'Document findings',
                    'Escalate if necessary',
                ],
            };
        }
        return guide;
    }
}
