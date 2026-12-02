import {HttpClient} from '@angular/common/http';
import {Injectable, signal} from '@angular/core';
import {GeneralElectionCommitteeDetails} from '@api/GeneralElectionCommitteeDetails';
import {BehaviorSubject} from 'rxjs';

@Injectable({providedIn: 'root'})
export class GeneralElectionCommitteeDetailsService {
    committeeDetails = signal<GeneralElectionCommitteeDetails | undefined>(undefined);
    isDataFormDirty = signal(false);
    reload$ = new BehaviorSubject<void>(undefined);

    constructor(private readonly http: HttpClient) {}

    generalElectionCommitteeDetails = (committeeId: string) =>
        this.http.get<GeneralElectionCommitteeDetails>(`/api/general-election/committees/${committeeId}`);
}
