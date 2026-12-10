@extends('mail.layout')

@section('body')
  {!! $content !!}
@endsection

@section('footer')
  You’re receiving this because you agreed to hear from Access PHS.<br>
  <a href="{{ $unsubscribeUrl }}" style="color:#7a8299;">Unsubscribe</a>
@endsection
