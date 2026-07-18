import { Component } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Store } from '@ngxs/store';
import { VerifyEmailOtp, VerifyNumberOTP, VerifyRegistrationOtp } from '../../../shared/action/auth.action';
import { Breadcrumb } from '../../../shared/interface/breadcrumb';
import { AuthNumberLoginState } from '../../../shared/interface/auth.interface';
import { AuthService } from '../../../shared/services/auth.service';

@Component({
  selector: 'app-otp',
  templateUrl: './otp.component.html',
  styleUrls: ['./otp.component.scss'],
})
export class OtpComponent {

  public form: FormGroup;
  public email: string;
  public otpType: any;
  public number: AuthNumberLoginState;
  public otpLength: number = 5;

  public breadcrumb: Breadcrumb = {
    title: "OTP",
    items: [{ label: 'OTP', active: true }]
  }

  constructor(
    public router: Router, 
    public store: Store, 
    public authService: AuthService,
    public formBuilder: FormBuilder
  ) {
    this.form = this.formBuilder.group({
      otp: new FormControl('', [Validators.required, Validators.minLength(5)]),
    });
  }

  ngOnInit(){
    this.otpType = this.authService.otpType;
    this.otpLength = this.otpType === 'registration' ? 6 : 5;
    this.form.controls['otp'].setValidators([Validators.required, Validators.minLength(this.otpLength)]);
    this.form.controls['otp'].updateValueAndValidity();

    if(this.otpType === 'email'){
      this.email = this.store.selectSnapshot(state => state.auth.email);
      if(!this.email){
        this.router.navigateByUrl('/auth/login');
      }
    } else if(this.otpType === 'number'){
      this.number = this.store.selectSnapshot(state => state.auth.number);
      if(!this.number.phone){
        this.router.navigateByUrl('/auth/login');
      }
    } else if(this.otpType === 'registration'){
      this.email = this.store.selectSnapshot(state => state.auth.email);
      if(!this.email){
        this.router.navigateByUrl('/auth/register');
      }
    } else {
      this.router.navigateByUrl('/auth/login');
    }
  }


  submit() {
    this.form.markAllAsTouched();
    if(this.form.valid){
      var action;
      var value;
      if(this.otpType === 'email') {
        value = { email: this.email, token: this.form.value.otp };
        action = new VerifyEmailOtp(value);
      } else if(this.otpType === 'number') {
        value = { phone: this.number.phone, country_code: this.number.country_code, token: this.form.value.otp };
        action = new VerifyNumberOTP(value);
      } else if(this.otpType === 'registration') {
        value = { email: this.email, otp: this.form.value.otp };
        action = new VerifyRegistrationOtp(value);
      }

      this.store.dispatch(action).subscribe({
        complete: () => {
          if(this.otpType === 'email'){
            this.router.navigateByUrl('/auth/update-password');
          } else if(this.otpType === 'registration'){
            this.router.navigateByUrl('/auth/login');
          } else {
            this.router.navigateByUrl('/account/dashboard');
          }
        }
      });
    }
  }

  resendOtp() {
    // Reset the form
    this.form.reset();

    // Navigate back to login to restart the process
    // You might want to implement actual resend logic here based on your auth service
    this.router.navigateByUrl('/auth/login');
  }

}

