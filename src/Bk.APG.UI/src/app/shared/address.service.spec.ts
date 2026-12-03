import {HttpClient, HttpParams} from '@angular/common/http';
import {AddressSearchDto} from '@api/AddressSearchDto';
import {of} from 'rxjs';
import {Mocked} from 'vitest';
import {NO_SPINNER} from '../interceptor/no-spinner.interceptor';
import {AddressService} from './address.service';

describe('AddressService', () => {
    let service: AddressService;

    const httpClientMock = {
        get: vi.fn(() => of()),
    } as unknown as Mocked<HttpClient>;

    const searchDto: AddressSearchDto = {
        street: 'Bahnhofstrasse',
        zip: '5400',
        city: 'Baden',
    };

    beforeEach(() => {
        service = new AddressService(httpClientMock);
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should get address suggestions', () => {
        let response;

        service.getAddressSuggestions(searchDto).subscribe(value => (response = value));

        const expectedParams = new HttpParams().set('street', 'Bahnhofstrasse').set('zip', '5400').set('city', 'Baden');

        expect(httpClientMock.get).toHaveBeenCalledWith(
            '/api/addresses/search',
            expect.objectContaining({
                params: expectedParams,
            })
        );
        expect(httpClientMock.get.mock.calls[0][1]?.context?.get(NO_SPINNER)).toBe(true);
        expect(response).toBeUndefined();
    });
});
