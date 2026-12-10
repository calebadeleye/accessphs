{!! $greeting ? $greeting."\n\n" : '' !!}@foreach($plainLines as $line)
{!! $line !!}

@endforeach
@if($actionText && $actionUrl)
{!! $actionText !!}: {!! $actionUrl !!}

@endif
The Access PHS team
{!! $address !!}
