import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable, throwError } from "rxjs";
import { catchError, shareReplay } from "rxjs/operators";
import { environment } from "../../../environments/environment";
import { AuthNumberLoginState, AuthStateModal, AuthUserForgotModel, AuthUserStateModel, AuthVerifyNumberOTPState, RegisterModal, UpdatePasswordModel, VerifyEmailOtpModel, VerifyRegistrationOtpModel } from "../interface/auth.interface";

@Injectable({
  providedIn: "root",
})
export class AuthService {

  public redirectUrl: string | undefined;
  public otpType: string;

  private areaPinCache$?: Observable<any>;

  constructor(private http: HttpClient) {}

  register(payload: RegisterModal): Observable<any>{
    return this.http.post(`${environment.URL}/register`, payload);
  }

  login(payload: AuthUserStateModel): Observable<any> {
    return this.http.post(`${environment.URL}/login`, payload);
  }

  loginWithNumber(payload: AuthNumberLoginState): Observable<AuthStateModal>{
    return this.http.post<AuthStateModal>(`${environment.URL}/login/number`,payload)
  }

  forgotPassword(payload: AuthUserForgotModel): Observable<any> {
    return this.http.post(`${environment.URL}/forgot-password`, payload);
  }

  verifyEmailOtp(payload: VerifyEmailOtpModel): Observable<any> {
    return this.http.post(`${environment.URL}/verify-token`, payload);
  }

  verifyRegistrationOtp(payload: VerifyRegistrationOtpModel): Observable<any> {
    return this.http.post(`${environment.URL}/verify-registration-otp`, payload);
  }

  verifyNumberOtp(payload: AuthVerifyNumberOTPState): Observable<AuthStateModal> {
    return this.http.post<AuthStateModal>(`${environment.URL}/verify-otp`, payload);
  }

  updatePassword(payload: UpdatePasswordModel): Observable<any> {
    return this.http.post(`${environment.URL}/update-password`, payload);
  }

  logout(): Observable<any> {
    return this.http.post(`${environment.URL}/logout`, {});
  }
  
  validatePinCode(payload: any): Observable<any> {
    return this.http.post(`${environment.URL}/validPincode`, payload);
  }

  fetchAreaPINCodeJSON(): Observable<any> {
    return this.http.get<any>(`${environment.URL}/allCitiesList`);
    // return this.http.get<any>(`assets/pincode_cleaned.json`);
  }

  fetchAreaPINCodeJSONWithoutLogin(): Observable<any> {
    // State/City/Area/Pincode is static reference data. The remote `/allcityWithoutlogin`
    // endpoint streams a ~61MB payload so slowly it never completes in the browser
    // (request hangs, JSON is truncated) which left the State dropdown empty. We instead
    // ship a trimmed copy ({ StateName, District, OfficeName, Pincode }) as a local asset
    // so the cascade loads instantly and reliably, with no auth (no 401 logout) and no
    // dependency on the slow API. Cached in-memory for the session via shareReplay.
    if (this.areaPinCache$) {
      return this.areaPinCache$;
    }

    this.areaPinCache$ = this.http.get<any>('assets/pincode-data.json').pipe(
      shareReplay(1),
      catchError(err => {
        this.areaPinCache$ = undefined; // allow a retry on the next attempt
        return throwError(() => err);
      })
    );
    return this.areaPinCache$;
  }


}
