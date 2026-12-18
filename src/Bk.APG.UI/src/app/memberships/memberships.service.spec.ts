// @vitest-environment node
import {HttpClient} from '@angular/common/http';
import {of} from 'rxjs';
import {Mocked} from 'vitest';
import {MembershipsService} from './memberships.service';

describe('MembershipsService', () => {
    let service: MembershipsService;

    const httpClientMock = {
        get: vi.fn(() => of()),
        post: vi.fn(() => of()),
        put: vi.fn(() => of()),
        delete: vi.fn(() => of()),
    } as unknown as Mocked<HttpClient>;

    beforeEach(() => {
        service = new MembershipsService(httpClientMock);
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should update membership', () => {
        service.updateMembership({
            id: '1',
            personId: '100',
            committeeId: '100',
            maximumEmploymentLevel: 10,
            beginDate: new Date(2024, 1, 1),
            endDate: new Date(2024, 2, 1),
            electionTypeId: 'electionTypeId',
            functionId: 'functionId',
            electionOfficeId: 'electionOfficeId',
            functionName: '',
            electionOfficeName: '',
            inCorrelationWithFederalDuty: true,
            rowVersion: 123,
            canEdit: true,
            canEditBeginDate: true,
            canEditEndDateAndElectionType: true,
            canDelete: true,
        });

        expect(httpClientMock.put).toHaveBeenCalledWith('/api/memberships/1', {
            id: '1',
            personId: '100',
            committeeId: '100',
            maximumEmploymentLevel: 10,
            beginDate: new Date(2024, 1, 1),
            endDate: new Date(2024, 2, 1),
            electionTypeId: 'electionTypeId',
            functionId: 'functionId',
            electionOfficeId: 'electionOfficeId',
            functionName: '',
            electionOfficeName: '',
            inCorrelationWithFederalDuty: true,
            rowVersion: 123,
            canEdit: true,
            canEditBeginDate: true,
            canEditEndDateAndElectionType: true,
            canDelete: true,
        });
    });

    it('should delete membership', () => {
        service.deleteMembership('1');

        expect(httpClientMock.delete).toHaveBeenCalledWith('/api/memberships/1');
    });
});
