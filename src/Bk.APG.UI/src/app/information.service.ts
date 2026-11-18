import {HttpClient} from '@angular/common/http';
import {Injectable, signal} from '@angular/core';
import {VersionDto} from '@api/VersionDto';
import {first} from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class InformationService {
    readonly applicationVersion = signal<string | undefined>(undefined);

    constructor(private readonly http: HttpClient) {}

    loadApplicationVersion(): void {
        this.http
            .get<VersionDto>('/api/information/version')
            .pipe(first())
            .subscribe(v => this.applicationVersion.set(v.applicationVersion));
    }
}
