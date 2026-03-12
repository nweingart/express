'use strict'

var express = require('../')
  , request = require('supertest');

describe('req', function(){
  describe('.timedOut', function(){
    it('should default to false', function(done){
      var app = express();

      app.use(function(req, res){
        res.send(String(req.timedOut));
      });

      request(app)
      .get('/')
      .expect(200, 'false', done);
    })

    it('should be true after a timeout fires', function(done){
      var app = express();

      app.use(app.requestTimeout(10));

      app.use(function(req, res){
        setTimeout(function(){
          if (!res.headersSent) {
            res.send(String(req.timedOut));
          }
        }, 50);
      });

      request(app)
      .get('/')
      .expect(408, done);
    })
  })
})
