import {Routes} from '@angular/router';
import {ObUnsavedChangesGuard} from '@oblique/oblique';
import {Role} from '../auth/Role';
import {RoleGuard} from '../auth/role.guard';
import {GeneralElectionCommitteesService} from '../general-election/ge-committees/ge-committees.service';

export const worklistRoutes: Routes = [
    {path: '', loadComponent: () => import('./worklist.component').then(x => x.WorklistComponent), pathMatch: 'full'},
    {
        path: 'create',
        loadComponent: () => import('./worklist-task-create/worklist-task-create.component').then(x => x.WorklistTaskCreateComponent),
        canActivate: [RoleGuard],
        canDeactivate: [ObUnsavedChangesGuard],
        data: {
            allowedRoles: [Role.Admin],
        },
        providers: [GeneralElectionCommitteesService],
    },
    {
        path: ':id',
        loadComponent: () => import('./worklist-task-edit/worklist-task-edit.component').then(x => x.WorklistTaskEditComponent),
        canDeactivate: [ObUnsavedChangesGuard],
        data: {
            allowedRoles: [Role.Allow],
        },
    },
];
